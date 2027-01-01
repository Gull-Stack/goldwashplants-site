# goldwashplants — notes

Durable facts a future session or teammate needs. Not a diary — the dated
narrative belongs in the CLAUDE.md Session Log.

Write for someone who was not in the room: no "as discussed", no bare pronouns.
Never put passwords, API keys, or tokens in this file.

## Chase Shillig on trommels and shipping (email, 31 Dec 2026, 7:12 PM MT)

- Trommels: "all over the place", "from 50k" up to whatever someone wants to build. The 2026 buyers guide now says "From $50,000, depending on the build".
- Shipping: a customer told Chase they saw shipping was included or free. Chase asked Bryce Morgan if the site says that.
  It did, in one line of `src/blog/gold-wash-plant-cost-guide.njk`. Changed to "We quote shipping to your location", live 1 Jan 2027.
  Chase has not said what his shipping policy is. Do not write "free" or "included" unless he does.
- Pump, his words (email, 1 Jan 2027, 1:13 AM MT): "Yes the m30 and m50 do include water pumps and hoses." M100 and up do not include a pump.

## Two questions for Chase Shillig (emailed 31 Dec 2026): what to change when he answers

Bryce Morgan asked for this on 31 Dec 2026: when Chase answers, the Mac mini desk
takes the answer and edits the site. The figures below are Chase's to give. Using
a number that Chase wrote is not "setting a price". Never use a number he did not write.

**1. Does he take trade-ins toward a bigger plant?** Two pages say he does; nobody has confirmed it.
- `src/blog/choosing-right-size-gold-wash-plant.njk`: "Trade up later: We offer trade-in credit toward larger units"
- `src/blog/buying-gold-wash-plant-from-usa.njk`: "Upgrade programs: Future equipment upgrades and trade-ins"
- Yes: keep both lines. Add a condition only if Chase gave one.
- No: remove both list items.
- `used-vs-new-gold-wash-plant.njk` talks about dealers in general. Leave it alone.

**2. Is $150,000 to $400,000 fair for a full small setup (plant, excavator or loader, water, screens)?**
- `src/blog/gold-mining-equipment-buyers-guide-2026.njk` has it three times: the FAQ schema, the quick-answer box and the visible FAQ. All three must match.
- Yes: no change.
- A new range: change all three. The "$150,000-$250,000" investment line lower on that page is a separate tier. Say in the pull request if it no longer fits.
- "Don't publish a number": remove the total from all three.

If the answer is unclear, or covers only one question, do the clear part and say what is missing.
Then run `npm run build`, add a session log entry, and open a draft pull request. Merging to main publishes the site.

**Answered 31 Dec 2026** (Chase, email thread "Re: Two quick questions", as relayed in the HQ task):
- Trade-ins: "No we don't". Both list items removed.
- Full setup: "55,000-550,000", meaning wash plant, water pump, hoses and spare parts kits. All three
  places in the buyers guide now say that, and say the excavator or loader is not in the figure
  (his list does not include one; the old total did).
- CLOSED 31 Dec: the per-size lines are removed on Bryce's word, and the $250,000 is labelled as an example. Before that: the buyers guide still has per-size "Investment" lines
  ($150,000-$250,000 small, $250,000-$450,000 medium, $500,000+ large) and a $250,000 example cost
  for a 100-ton plant. Chase did not write those, and his low end of $55,000 is far below the small
  tier. The same page also says "we quote each wash plant ... rather than publish a list price".
- **Chase's prices, his words (email, 31 Dec 2026, 5:19 PM MT):** M30 $55,000. M50 $66,500. M100 $129,000
  without pump. M200 $198,000 without pump. M300 $330,000 without pump. He wrote them in answer to
  "what's the full setup range for each size?" and asked where the articles are. He also said "I thought we had
  a pricing page with everything in it". There is none: `/pricing/` redirects to `/products/`, which shows no prices.
  Published 1 Jan 2027 on `/pricing/` (that redirect is gone). Bryce Morgan approved it.
- Trommel price: answered 31 Dec 2026 ("from 50k"). See the top section of this file. Do not put $80,000-$500,000 back.
- Not touched: root `blog/*.html` files are old pre-Eleventy copies that the build does not read.

## Who

- **Chase Shillig** — owner, chase@goldwashplants.com, +1 661-810-1844, texts
  (iMessage). Personal address eshillig@yahoo.com shows up on his own test
  leads. Does not follow jargon ("proposal", "CRM" meant nothing to him on
  17 Sep 2026) — write to him in plain words about people and sales.
- Pays $55–59/mo. On 17 Sep 2026 Bryce offered to swap the retainer for a cut
  of each sale if a lead-status page and pay-now quote links get him sales.

## Decisions

- (what we chose, and why — the why is the part that ages well)

## Gotchas

- **Form email now sends as goldwashplants.com (fixed 31 Aug 2026).** It used
  to send as `leads@gullstack.com` from a goldwashplants.com form, which does
  not align with this domain's DMARC policy (`p=quarantine`), and a test reply
  landed in spam.
  - goldwashplants.com is authenticated in the GullStack SendGrid account
    (user `u59904785`, domain-auth id `32751941`). Three CNAMEs in Cloudflare,
    all **DNS only** — proxying them breaks SendGrid:
    `em` → `u59904785.wl036.sendgrid.net`,
    `gwp._domainkey` → `gwp.domainkey.u59904785.wl036.sendgrid.net`,
    `gwp2._domainkey` → `gwp2.domainkey.u59904785.wl036.sendgrid.net`.
  - **The DKIM selector is `gwp`, not the usual `s1`/`s2`.** A *different*
    SendGrid account (`u13370908`) already owns `s1._domainkey`,
    `s2._domainkey` and `fwmail` on this domain. Nobody has established what
    still sends through that account, so those records were left alone and a
    custom selector was used instead. Do not overwrite `s1`/`s2` here.
  - Verified 31 Aug 2026 on a real send to bryce@gullstack.com:
    `dkim=pass header.i=@goldwashplants.com header.s=gwp`,
    `spf=pass` (return path `em.goldwashplants.com`),
    `dmarc=pass header.from=goldwashplants.com`, delivered to **inbox**.
  - The root SPF record was left as `v=spf1 include:_spf.google.com ~all`.
    Adding SendGrid is unnecessary — the return path is on
    `em.goldwashplants.com`, which carries its own SPF and aligns under
    relaxed DMARC.
- **`FROM_EMAIL` cannot be read back from Vercel.** It is stored encrypted, so
  `vercel env pull` writes `FROM_EMAIL=""`. The code default in
  `api/submit-lead.js` is the readable source of truth. Also note the Vercel
  CLI cannot add a Preview var for *all* branches — `vercel env add FROM_EMAIL
  preview --value ... --yes` loops on `git_branch_required`. Preview therefore
  falls through to the code default, which is correct.
- **`leads@goldwashplants.com` is a send-only address.** The confirmation email
  invites a reply, so it sets `replyTo: SALES_EMAIL`
  (`chase@goldwashplants.com`). Keep that if the From address changes.
- (things that broke, and what actually fixed them)

## Links

- (dashboards, live URLs, Notion pages, ticket queues)
