// Gold Wash Plants - Lead Submission API
// Stores leads in Supabase + emails via SendGrid

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY;
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const SALES_EMAIL = process.env.SITE_EMAIL || 'chase@goldwashplants.com';

// Shared across every client lead endpoint. Canonical copy lives in
// Gull-Stack/walkthru-labs → shared/lead-spam-filter.js; this is a synced copy,
// so fix it there and re-run shared/sync-lead-spam-filter.sh, not here.
import { classifyLead } from './lead-spam-filter.js';
import { saveLead, markLead } from './_hoodoo-leads.js';
// Must be on a domain authenticated in SendGrid. goldwashplants.com is
// authenticated (DKIM selector gwp/gwp2, return path em.goldwashplants.com),
// so the From domain aligns with the site and passes the domain's own
// DMARC policy (p=quarantine). Sending as leads@gullstack.com did not
// align, and a 31 Aug 2026 test reply landed in spam.
const FROM_EMAIL = process.env.FROM_EMAIL || 'leads@goldwashplants.com';
const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET_KEY;

// === SPAM PROTECTION ===
// Business suffixes that are legitimately consonant-heavy. Stripped before the
// consonant-run check, otherwise "Martian gold miners LLC" collapses to
// "...minerSLLC" and trips it. Cost us a real 200-ton Alaska lead on 2026-07-12.
const BUSINESS_SUFFIXES = /\b(llc|l\.l\.c|inc|corp|corporation|ltd|limited|co|plc|gmbh|pty|pte|sarl|bv|nv|ab|as|oy|sa|srl|spa|kg|ag)\b\.?/gi;

function isGibberish(text) {
  if (!text || text.length < 2) return false;
  let stripped = String(text).replace(BUSINESS_SUFFIXES, ' ');
  const cleaned = stripped.toLowerCase().replace(/[^a-z]/g, '');
  if (cleaned.length < 2) return false;
  // `y` is a vowel for this purpose. Treating it as a consonant made
  // a real lead's address read as vowel-less and was flagged on 2026-05-27.
  const vowels = cleaned.match(/[aeiouy]/g);
  if (!vowels || vowels.length < cleaned.length * 0.15) return true;
  if (/[^aeiouy]{5,}/i.test(cleaned)) return true;
  return false;
}

// Scripted submissions that POST straight to this endpoint. Same fingerprint
// every time: name "test", message "Test submission.", and a phone in one of the
// ranges reserved for fiction (555-0100..0199). Four of these hit Chase 7/20-7/22.
function isKnownBotFingerprint({ name, phone, message }) {
  const n = (name || '').trim().toLowerCase();
  if (n === 'test' || n === 'test test' || n === 'testing') return 'bot_test_name';
  const digits = (phone || '').replace(/\D/g, '');
  if (/^1?\d{3}55501\d{2}$/.test(digits)) return 'bot_reserved_phone';
  if ((message || '').trim().toLowerCase() === 'test submission.') return 'bot_test_message';
  return false;
}

function looksLikeSpam(data) {
  const { name, website, _timestamp, email, message, phone } = data;
  if (website) return 'honeypot';
  if (_timestamp) {
    const elapsed = Date.now() - parseInt(_timestamp, 10);
    if (elapsed < 3000) return 'too_fast';
  }
  const botFingerprint = isKnownBotFingerprint({ name, phone, message });
  if (botFingerprint) return botFingerprint;
  if (isGibberish(name)) return 'gibberish_name';
  if (name && name.trim().length < 2) return 'short_name';

  // Truly non-name characters (URLs, code, pipes). Allow apostrophes, hyphens, dots, spaces, diacritics.
  if (name && /[|<>{}[\]\\\/~`^]/.test(name)) return 'suspicious_name_chars';

  // NOTE: previous version rejected any single-word mixed-case name (e.g. "McDonald",
  // "DeAngelo", "MacGregor", "LaShawn") as a bot. That dropped real leads silently.
  // Mixed case alone is not a spam signal.

  // Gibberish email local part (before @)
  if (email) {
    const localPart = email.split('@')[0];
    if (isGibberish(localPart)) return 'gibberish_email';
    // Spam/affiliate email domains
    const spamDomains = /@.*(affiliate|marketing|seo-|bulk|promo|blast|leads|spammer|filler|nosefiller)/i;
    if (spamDomains.test(email)) return 'spam_email_domain';
    const disposable = /@(mailinator|guerrillamail|tempmail|throwaway|yopmail|sharklasers|grr\.la|guerrillamailblock|dispostable|maildrop|cool-affiliates)\./i;
    if (disposable.test(email)) return 'disposable_email';
  }

  // Block common spam patterns in message
  if (message) {
    const spamPatterns = /\b(viagra|casino|crypto|bitcoin|lottery|prize|winner|click here|buy now|free money|nigerian|prince|seo services|web design services|backlink|link building)\b/i;
    if (spamPatterns.test(message)) return 'spam_content';
    // ANY URL in message that isn't goldwashplants.com = suspicious
    const urls = message.match(/https?:\/\/[^\s)]+/g) || [];
    const externalUrls = urls.filter(u => !u.includes('goldwashplants.com'));
    if (externalUrls.length > 0) return 'external_url';
    // Message completely irrelevant to gold mining (no mining/equipment keywords in a short message with a URL)
  }

  return false;
}

// === RATE LIMITING ===
// Mar 20-22 2026 a single bot posted 187 submissions in 72 hours. Turnstile now
// blocks the widget path, but this endpoint accepts direct POSTs, so a script
// can still hammer it — those arrive flagged rather than dropped, which means
// 187 emails to Chase. This caps one IP at 5 submissions per 10 minutes.
//
// Deliberately in-memory: this is a serverless function with no Redis or KV
// attached, so the window is per warm instance, not global. That is imperfect —
// a distributed flood from many IPs still gets through — but it stops the
// single-source flood that actually happened, at zero infrastructure cost.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const rateBuckets = new Map();

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length) return fwd.split(',')[0].trim();
  return req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const hits = (rateBuckets.get(ip) || []).filter(t => now - t < RATE_WINDOW_MS);
  hits.push(now);
  rateBuckets.set(ip, hits);
  // Keep the map from growing without bound on a long-lived instance.
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets) {
      if (!v.length || now - v[v.length - 1] > RATE_WINDOW_MS) rateBuckets.delete(k);
    }
  }
  return hits.length > RATE_MAX;
}

async function sendEmail({ to, from, fromName, subject, html, replyTo, cc }) {
  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${SENDGRID_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }], ...(cc ? { cc: [{ email: cc }] } : {}) }],
      from: { email: from, name: fromName || 'Gold Wash Plants' },
      reply_to: replyTo ? { email: replyTo } : undefined,
      subject,
      content: [{ type: 'text/html', value: html }],
    }),
  });
  // Return a RESULT, never a bare boolean that call sites can drop. `detail`
  // carries SendGrid's own error body, which names the real cause (duplicate
  // recipient across to/cc, unverified sender, revoked key) instead of a bare
  // status. A silent send failure is how leads go missing for months.
  let detail = '';
  if (!response.ok) {
    try { detail = (await response.text()).slice(0, 400); } catch (e) { detail = ''; }
  }
  return { ok: response.ok, status: response.status, detail };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // Same success shape a real visitor sees — a flooding script gets no signal
  // that it has been throttled, and a genuine double-submit is not alarmed.
  const ip = clientIp(req);
  if (isRateLimited(ip)) {
    console.log(`[RATE LIMIT] ip=${ip} blocked`);
    return res.status(200).json({ success: true, message: "Thank you! We'll be in touch within 24 hours." });
  }

  try {
    const { name, email, phone, interest, location, message, website, _timestamp } = req.body;
    const turnstileToken = req.body['cf-turnstile-response'];

    // Turnstile verification (if secret is configured)
    let flaggedReason = null;

    if (TURNSTILE_SECRET) {
      if (!turnstileToken) {
        console.log(`[TURNSTILE FLAG] reason=missing_token name="${name}" email="${email}"`);
        flaggedReason = 'turnstile_missing';
      } else {
        const tsResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `secret=${encodeURIComponent(TURNSTILE_SECRET)}&response=${encodeURIComponent(turnstileToken)}`,
        });
        const tsResult = await tsResponse.json();
        if (!tsResult.success) {
          console.log(`[TURNSTILE FLAG] reason=failed_verification name="${name}" email="${email}" errors=${JSON.stringify(tsResult['error-codes'])}`);
          flaggedReason = 'turnstile_failed';
        }
      }
    }

    if (!flaggedReason) {
      const spamReason = looksLikeSpam({ name, website, _timestamp, email, message, phone });
      if (spamReason) {
        console.log(`[SPAM FLAG] reason=${spamReason} name="${name}" email="${email}"`);
        flaggedReason = spamReason;
      }
    }

    // Turnstile catches bots. It does not catch a salesperson filling the form
    // properly to pitch Chase, which is the bigger share of what arrives.
    if (!flaggedReason) {
      const triage = classifyLead({
        name, email, phone, message,
        extraText: [interest, location].filter(Boolean).join(' '),
      });
      if (triage.verdict !== 'clean') {
        console.log(`[LEAD TRIAGE] verdict=${triage.verdict} reasons=${triage.reasons.join('|')} name="${name}" — routed to Bryce, NOT the client`);
        flaggedReason = `${triage.verdict}: ${triage.reasons.join(', ')}`;
      }
    }

    // Honeypot is filled only by bots — hard drop (no save, no email).
    // Every other flag is uncertain (a real visitor's Turnstile widget can
    // fail), so those are saved AND emailed below, marked for review.
    if (flaggedReason === 'honeypot') {
      return res.status(200).json({ success: true, message: "Thank you! We'll be in touch within 24 hours." });
    }

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // NOTE: no `notes` column exists on the leads table — including it made
    // every insert fail (Postgres 42703) and silently lost the lead. The flag
    // reason is preserved in `message` and `status` instead.
    const leadData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || null,
      interest: interest || null,
      location: location?.trim() || null,
      message: flaggedReason
        ? `${message?.trim() || ''}\n\n[auto-flagged: ${flaggedReason}]`.trim()
        : (message?.trim() || null),
      source: 'goldwashplants.com',
      status: flaggedReason ? 'flagged' : 'new',
      email_sent: false,
      created_at: new Date().toISOString(),
    };

    // Insert into Supabase (if configured). Non-fatal: if the DB is
    // unreachable (paused/deleted project, network error) we log and keep
    // going so the lead still reaches sales via email instead of 500ing.
    let savedLead = null;
    if (SUPABASE_URL && SUPABASE_KEY) {
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': SUPABASE_KEY,
            'Authorization': `Bearer ${SUPABASE_KEY}`,
            'Prefer': 'return=representation',
          },
          body: JSON.stringify(leadData),
        });

        if (response.ok) {
          savedLead = await response.json();
        } else {
          console.error(`[SUPABASE] insert failed status=${response.status} ${await response.text().catch(() => '')}`);
        }
      } catch (dbErr) {
        console.error('[SUPABASE] insert unreachable, continuing to email:', dbErr?.cause?.code || dbErr?.message || dbErr);
      }
    }

    // Also in the table the Hoodoo HQ reads. A failed Turnstile check can be a real buyer and
    // goes to Bryce, not the client, so it is kept and marked. Pitches and spam stay out.
    const heldForCheck = Boolean(flaggedReason) && flaggedReason.startsWith('turnstile_');
    const copyId = !flaggedReason || heldForCheck
      ? await saveLead('gold-wash-plants', { ...leadData, service: leadData.interest, address: leadData.location })
      : null;
    if (copyId && !SENDGRID_API_KEY) await markLead(copyId, false, 'no_api_key');

    // Always notify sales (clean OR flagged) so a real lead is never silently
    // dropped; flagged leads are clearly marked for review. The confirmation
    // email to the submitter is sent only for clean leads.
    if (SENDGRID_API_KEY) {
     if (!flaggedReason) {
      const confirmationHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #b8860b 0%, #daa520 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">Thanks, ${name}!</h1>
          </div>
          <div style="padding: 30px; background: #f9f9f9;">
            <p style="font-size: 16px; color: #333;">We've received your inquiry and our team will contact you within 24 hours with pricing and availability.</p>
            <div style="background: white; padding: 20px; border-radius: 8px; border: 1px solid #ddd;">
              <p style="margin: 5px 0;"><strong>Interest:</strong> ${interest || 'General inquiry'}</p>
              <p style="margin: 5px 0;"><strong>Location:</strong> ${location || 'Not specified'}</p>
              ${message ? `<p style="margin: 5px 0;"><strong>Message:</strong> ${message}</p>` : ''}
            </div>
            <p style="font-size: 16px; color: #333; margin-top: 20px;">Questions? Reply to this email or call us directly.</p>
          </div>
          <div style="background: #1a1a1a; padding: 20px; text-align: center;">
            <p style="color: #888; margin: 0; font-size: 14px;">Gold Wash Plants — Custom Gold Mining Equipment</p>
          </div>
        </div>
      `;

      await sendEmail({
        to: email,
        from: FROM_EMAIL,
        subject: 'Thanks for contacting Gold Wash Plants!',
        html: confirmationHtml,
        // The body invites a reply. FROM_EMAIL is a send-only address, so point
        // replies at the sales inbox instead of letting them bounce.
        replyTo: SALES_EMAIL,
      });
     }

      // Send notification to sales — sent for every lead, flagged or not.
      const flagBanner = flaggedReason
        ? `<div style="background:#b00020;color:#fff;padding:12px;text-align:center;font-weight:bold;">&#9888;&#65039; AUTO-FLAGGED: ${flaggedReason} &mdash; verify before trusting this lead</div>`
        : '';
      const notificationHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${flagBanner}
          <div style="background: #b8860b; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">🔔 New Lead!</h1>
          </div>
          <div style="padding: 30px; background: #f9f9f9;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Name:</strong></td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${leadData.name}</td></tr>
              <tr><td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Email:</strong></td><td style="padding: 10px; border-bottom: 1px solid #ddd;"><a href="mailto:${leadData.email}">${leadData.email}</a></td></tr>
              <tr><td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Phone:</strong></td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${leadData.phone || 'Not provided'}</td></tr>
              <tr><td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Interest:</strong></td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${leadData.interest || 'Not specified'}</td></tr>
              <tr><td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Location:</strong></td><td style="padding: 10px; border-bottom: 1px solid #ddd;">${leadData.location || 'Not provided'}</td></tr>
            </table>
            ${leadData.message ? `<div style="margin-top: 20px; padding: 15px; background: white; border-radius: 8px; border: 1px solid #ddd;"><strong>Message:</strong><br/><p style="margin: 10px 0 0 0;">${leadData.message}</p></div>` : ''}
          </div>
          <div style="background: #1a1a1a; padding: 15px; text-align: center;">
            <p style="color: #888; margin: 0; font-size: 12px;">Lead from goldwashplants.com</p>
          </div>
        </div>
      `;

      const notify = await sendEmail({
        to: flaggedReason ? 'bryce@gullstack.com' : SALES_EMAIL,
        from: FROM_EMAIL,
        fromName: `${leadData.name} via Gold Wash Plants`,
        subject: `${flaggedReason ? `⚠️ FLAGGED (${flaggedReason})` : '🔔 New Lead'}: ${leadData.name} - ${leadData.interest || 'General Inquiry'}`,
        html: notificationHtml,
        replyTo: leadData.email,
        // No cc when the mail is already going to Bryce. SendGrid rejects a
        // personalization whose to and cc are the same address, and the send
        // fails silently because the endpoint still returns 200.
        cc: flaggedReason ? undefined : 'bryce@gullstack.com',
      });
      console.log(`[LEAD] name="${leadData.name}" flagged=${flaggedReason || 'no'} notify=${notify.ok ? 'sent' : `FAILED ${notify.status} ${notify.detail}`}`);
      if (!notify.ok) console.error(`[LEAD] 🔴 notification FAILED: ${notify.status} ${notify.detail}`);
      if (copyId) await markLead(copyId, notify.ok && !flaggedReason, flaggedReason || (notify.ok ? '' : `email ${notify.status}`));

      // Mark email as sent in Supabase (best-effort, never fatal)
      if (savedLead?.[0]?.id && SUPABASE_URL && SUPABASE_KEY) {
        try {
          await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${savedLead[0].id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'apikey': SUPABASE_KEY,
              'Authorization': `Bearer ${SUPABASE_KEY}`,
            },
            body: JSON.stringify({ email_sent: true }),
          });
        } catch (patchErr) {
          console.error('[SUPABASE] email_sent patch failed:', patchErr?.cause?.code || patchErr?.message || patchErr);
        }
      }

    }

    return res.status(200).json({
      success: true,
      message: "Thank you! We'll be in touch within 24 hours.",
      leadId: savedLead?.[0]?.id,
    });

  } catch (error) {
    console.error('Lead submission error:', error);
    return res.status(500).json({
      error: 'Something went wrong. Please try again or contact us directly.',
    });
  }
}
