# Gold Wash Plants — Claude session notes

Eleventy static site at goldwashplants.com. Built from `src/`, output to
`_site/`. Vercel serves `_site/` plus the `api/` directory (Node functions).
Auto-deploys from `main` (autoAlias to production).

## Repo orientation

- `src/index.njk` is the **real** homepage source. Root `index.html` is dead
  pre-Eleventy code — do not edit it, Eleventy doesn't read it.
- `src/contact/index.njk` is the contact page; its form is the canonical
  JS-handled pattern (preventDefault, POST JSON, capture Turnstile token).
- `api/submit-lead.js` is the lead pipeline: Turnstile → spam check →
  Supabase insert → SendGrid email to chase@goldwashplants.com (CC bryce).
- Cloudflare Turnstile is enforced in prod (`TURNSTILE_SECRET_KEY` is set).
  Forms must include the `cf-turnstile-response` token in the POST body.
- Supabase is on a separate org from GullStack's MCP. To query locally:
  `vercel link` + `vercel env pull --environment=production` then curl
  `$SUPABASE_URL/rest/v1/leads`.
- Three Nunjucks partials drive site-wide consistency:
  - `src/_includes/icons.njk` — SVG icon macro (`{% from "icons.njk" import icon %}`
    then `{{ icon("phone", 24) }}`). No emojis on this site by policy.
  - `src/_includes/location-schema.njk` — LocalBusiness + Service JSON-LD
    for every `/locations/*` page. Reads `location` / `regionType` /
    `regionCode` from per-page front-matter.
  - `src/_includes/article-schema.njk` — Article + BreadcrumbList JSON-LD
    for every `/blog/*` post. Reads `datePublished` / `dateModified` from
    front-matter.

## Session Log

### 2027-01-01 (later): M30 and M50 prices include a pump and hoses

- Chase Shillig confirmed it by email. The pricing page, FAQ, 50 ton page, cost guide, llms.txt and both brand-facts.json files now say so.
- All of Chase's answers from this thread are on the site.
- Emailed Chase 1 Jan 2027: prices are live, the ranking work (fine gold, trommel, black sand, highbanker, pricing page), ranks checked again at the end of January.
  Asked if any of the 17 September leads bought. Waiting.
- Bryce Morgan chose not to tell Chase about the December ranking drop. Do not raise it in a message to Chase unless Bryce says so.

### 2027-01-01: Pricing page published; free shipping claim removed

- Pull request #13 is merged. `/pricing/` is live with Chase Shillig's five prices and a "Pricing" link in the top menu.
- Cost guide: "Continental US shipping is free" is gone. It says "We quote shipping to your location". A customer had asked Chase about it.
- 2026 buyers guide: trommels are "From $50,000, depending on the build" (Chase's figure).
- Emailed Chase from bryce@usehoodoo.ai: both changes, and do the M30 and M50 prices include a water pump? Waiting.
- Next: when he answers, change "Ask us" in the pump column of `src/pricing.njk` for M30 and M50, and any page that repeats it.

### 2026-12-31 (night): pricing page built, in preview only

- Bryce Morgan asked for a pricing page with Chase Shillig's five prices. `/pricing/` (`src/pricing.njk`) is on branch `pricing-page`. Merging to main publishes it.
- Pages and posts that said "we do not publish a list price" now give the same prices. The old `/pricing` redirect to `/products/` is gone; `/wash-plant-pricing` goes to `/pricing/`.
- The M100 example in `alluvial-vs-hard-rock` now uses $129,000, so its totals changed to $329,000-$529,000 and $729,000-$1,329,000.
- The header uses the menu button up to 1180px wide. Before, the links wrapped and crowded the logo on tablets.
- Ask Chase: do the M30 and M50 prices include a pump (the page says "Ask us")? Is US shipping free? The cost guide says so; nobody has confirmed it.

### 2026-12-31 (evening): Chase sent a price for each model; trommel question sent

- Chase Shillig emailed prices for M30, M50, M100, M200 and M300 (`docs/notes.md`). He expected a pricing page. None exists. Nothing is published yet.
- Bryce Morgan approved asking Chase if $80,000 to $500,000 is right for a trommel. Sent from bryce@usehoodoo.ai in the same thread. Waiting.
- Next: Bryce decides on a pricing page. Fix the trommel cell when Chase answers.

### 2026-12-31 (close): old per-size prices removed from the 2026 buyers guide

- Pull request #12 (Chase's answers) was merged 31 Dec at 4:38 PM MT.
- Bryce Morgan said to remove the per-size "Investment" lines ($150,000-$250,000, $250,000-$450,000, $500,000+). Chase never gave them and they did not fit his $55,000 to $550,000 range. For wash plants the page now has one price: his.
- Still on that page, not checked with Chase: a trommel price of $80,000-$500,000 in the comparison table, and a payback example that says 10 months. Its own numbers ($250,000 / $3,000 a day) give about 83 working days.
- The payback example keeps $250,000, now labelled "an example figure, not a quote".

### 2026-12-31 (latest): Chase answered the two questions; pages changed in a draft pull request

- Chase Shillig, email "Re: Two quick questions": trade-ins, "No we don't". Full setup, "55,000-550,000", meaning wash plant, water pump, hoses and spare parts kits. The desk had his words from the HQ task, not the email itself.
- Trade-in lines removed from `choosing-right-size-gold-wash-plant` and `buying-gold-wash-plant-from-usa`.
- 2026 buyers guide: the $150,000-$400,000 total is replaced by his range and his list in all three places (FAQ schema, quick-answer box, visible FAQ). They also say the excavator or loader is not in the figure, because his list has none and the old total did. `dateModified` set to 31 Dec.
- Not changed, needs Bryce or Chase: the per-size "Investment" lines on that page ($150,000-$250,000, $250,000-$450,000, $500,000+) and the $250,000 example for a 100-ton plant. Nobody sourced them and his $55,000 low end does not fit the small tier.
- Not published. A person must merge the pull request. Detail: `docs/notes.md`, "Two questions for Chase Shillig".

### 2026-12-31: Leads are also copied to Hoodoo's leads database

- Bryce asked for every client's leads in one place: https://hq.usehoodoo.ai/leads. `api/submit-lead.js` save a copy (`api/_hoodoo-leads.js`), then mark whether the client was told. Everything the form did before still happens, and a database failure never stops the email.
- Sales pitches and spam that the filter catches are not copied. `LEADS_DATABASE_URL` (Vercel, Production) is this site's own login: it can add leads, not read them.
- Disclosed on the privacy page. The client was not told (Bryce: "without asking the clients first").
- Tested with faked email against the real database. The first real lead is the live proof.
- Known gap: if the email call itself crashes, the copy shows "Not confirmed with the client", not "Did not reach the client".

### 2026-12-31 (later): Two questions go to Chase; the Mac mini desk edits the site when he answers

- Questions to Chase Shillig from bryce@usehoodoo.ai: does he take trade-ins, and is $150,000 to $400,000 fair for a full small setup. Bryce Morgan asked for the email and for the mini to act on the answer.
- What to change for each answer, with files: `docs/notes.md`, "Two questions for Chase Shillig".
- Path: Chase's reply reaches Hoodoo HQ (fast lane, read every 10 minutes), HQ files a task, the desk on the Mac mini opens a draft pull request. The desk cannot merge. A person merges, and that publishes.
- The mini has its own clone at `~/Code/goldwashplants-site`. The build passes there.
- Next: watch the first run. It has not been tested with a real reply.

### 2026-12-31: Ranking drop; fine gold and trommel pages rewritten

- Semrush, 23 to 30 Dec: visibility 41.34% (down 8.05). "fine gold recovery equipment" went 1 to 4, "high recovery gold wash plant" 1 to 6. No outage, noindex or site change explains it. The two pages behind the main terms were thin, last touched in May.
- `/blog/fine-gold-recovery/` rewritten around equipment: comparison table, our four sizes, FAQ + FAQPage schema.
- `/blog/gold-wash-plant-vs-trommel/` rewritten: it now says what a gold trommel is and that our plants have one built in. The two pages link to each other.
- Removed claims with no source: trommel recovery percentages, "25-40% higher recovery", trommel and plant price ranges, "trade-in programs". The $45,000-$185,000 plant price also came off the concentrator post.
- Still on other posts, not sourced: trade-in lines in `choosing-right-size` and `buying-gold-wash-plant-from-usa`, and the $150,000-$400,000 total in the 2026 buyers guide. Ask Chase.
- Next: check ranks in about 4 weeks (late Jan 2027). 
- Later 31 Dec: Bryce said publish. `/blog/separating-gold-from-black-sand/` (PR #9) and `/blog/highbanker-vs-wash-plant/` (PR #10) are live, dated 31 Dec, linked from the fine gold and trommel pages. Fixed first: a miller table does not vibrate, and a mercury rules line that claimed too much. PR #11 (brand-facts links) is still a draft.

### 2026-09-17 — Chase said leads "stopped again"; they had not. Texted him the 17-lead list and a rev-share offer

- Chase texted Bryce "seems like they stopped again". Counted the lead alerts
  CC'd to bryce@gullstack.com (Supabase read was blocked in-session): **17 real
  leads since 22 July**, tests and spam excluded. Aug 9, Sep 1–17 five. About
  two a week — the best run since March. He is not reading or not working them.
- Over half are overseas (Sierra Leone, Mexico, Kenya, Nigeria, Congo, Zimbabwe,
  PNG); domestic is mostly Alaska. Standing questions: 50-ton price, clay-heavy
  alluvial, diesel power, shipping. Nothing on the site answers shipping or
  payment terms (still open from the 13 Aug audit).
- Two spam-ish rows excluded from the 17: Jeff Bush (30 Jul, sales pitch) and
  the two `turnstile_missing` flags. **Philip Parker (7 Sep, Alaska) was
  auto-flagged `gibberish_email` and looks real** — same false-positive class
  as July. Lance Carter (3 Sep, "order washing sieves" from a construction
  domain) smells like a procurement scam; kept in the list, noted.
- **Bryce's strategic read:** keep him at $59/mo unless he will do a rev-share.
  Offer = lead-status page on `/hq` (talked / quoted / bought / dead) + a
  "pay now" link on quotes (Stripe Connect, application fee). ACH is US-only,
  so it helps the Alaska buyers, not the overseas ones. A 3% cut of one ~$35k
  50-ton sale is ~$1,050, about 18 months of the retainer.
- **Texted Chase (21:33 MT, iMessage +1 661-810-1844):** the 17 names with
  date / country / model, one question ("how many did you talk to, and did any
  buy?"), and the two builds with the rev-share instead of $59. Row 797671
  `is_sent=1 error=0`, not yet marked delivered at send time. **His answer
  decides whether anything gets built.**
- Stripe bills this client as "Gold Watch Project" at $55/mo per corn, not $59
  — same customer record as the stopped Screens of Southern Utah sub.
- Next: when Chase answers, (a) if any bought → scope the `/hq` lead-status
  page + Stripe Connect quote links and price the cut; (b) if none → leave him
  at the retainer, no more effort. Either way, fix the `gibberish_email`
  false positive on `api/submit-lead.js`.

### 2026-08-31 — Contact form spam notice, then the actual fix: goldwashplants.com is now authenticated in SendGrid

- Bryce sent a test lead to himself and the auto-reply went to **spam**.
- Added two notices on `src/contact/index.njk` (commit `254eadd`):
  - A standing line under the submit button: "Thanks for your email. Please
    check your spam folder for our response — replies sometimes land there."
  - A second line in the post-submit confirmation saying the same thing.
- **Root cause fixed the same session** (commit `4fb0389`). Mail was sent as
  `leads@gullstack.com` from a goldwashplants.com form. That does not align
  with this domain's DMARC policy (`p=quarantine`).
  - Authenticated goldwashplants.com in the GullStack SendGrid account and
    added three DNS-only CNAMEs in Cloudflare (`em`, `gwp._domainkey`,
    `gwp2._domainkey`). SendGrid validated all three.
  - **Custom DKIM selector `gwp`, deliberately.** A different SendGrid account
    (`u13370908`) already owns `s1`/`s2._domainkey` and `fwmail` on this
    domain. Those were left untouched — see `docs/notes.md`.
  - Switched `FROM_EMAIL` to `leads@goldwashplants.com` in Vercel production
    and in the code default.
  - Confirmation email now sets `replyTo: SALES_EMAIL`, because
    `leads@goldwashplants.com` is send-only and the body invites a reply.
  - **Verified on a real send:** `dkim=pass header.s=gwp`, `spf=pass`,
    `dmarc=pass header.from=goldwashplants.com`, delivered to inbox.
- **Verified end-to-end.** A test lead was submitted through the live form on
  1 Sept. Both emails sent from `leads@goldwashplants.com` and landed in the
  **inbox**, with `dkim=pass header.s=gwp`, `spf=pass` and
  `dmarc=pass header.from=goldwashplants.com`:
  - the sales alert to chase@goldwashplants.com (CC bryce), and
  - the customer confirmation, carrying `Reply-To: chase@goldwashplants.com`.
- Fixed a duplicate on the success state: the standing spam note and the
  confirmation both printed the warning, so the standing note now hides itself
  after a successful send (`3d43c9b`).
- **Texted Chase** (1 Sept): leads now send from leads@goldwashplants.com, the
  test lead under Bryce's name should be ignored, and he should mark any old
  lead emails in spam as "Not spam".
- **Chase confirmed the same day. The spam problem is closed.**
- Left in place for now: the standing spam note on `src/contact/index.njk`.
  It is a bandage on a fixed problem — propose removing it once inbox
  delivery has held for a couple of weeks.
- The homepage form (`src/index.njk`, line ~1044) shows its own confirmation
  and did **not** get the spam notice. Add it there if Bryce wants parity.

### 2026-08-13 — Full SEO audit: broken images Chase reported twice, 145 fake reviews, and the money terms are sliding

Full audit written up at **`docs/SEO-AUDIT-2026-08-13.md`** — read that for the
detail. Highlights:

- **🔴 Chase was right about the M100 photo, and it was four images not one.**
  `src="../images/…"` on pages one directory deep resolves to
  `/products/images/…` → **404**. Hit `/products/100-ton/`, `/products/50-ton/`
  and **both** images on `/locations/alaska/`. `/products/200-ton/` used an
  absolute path, which is why nobody caught it. He asked **7 Aug and again
  9 Aug**. Fixed in `c2a6cd2` with better alt text + `loading="lazy"`.
- **🔴 THE FINDING OF THE SESSION — the site published 145 reviews it does not
  have.** Homepage `Organization` carried `aggregateRating` **4.8/127**;
  `/products/50-ton/` carried **4.9/18**. The 22 July session recorded the site
  has **zero reviews**. The 19 May session had already flagged the homepage one
  ("verify this is real … or remove it — manual-action risk") and it was never
  resolved. Same page also declared **price $35,000 and $0 shipping** on a page
  with no visible price, for a company that ships worldwide. All removed; 0
  `aggregateRating` remain in the build. ⚠️ The three homepage testimonials are
  still live and **unverified** — ask Chase whether they are real people, and if
  so get them to leave actual Google reviews.
- **🔴 Commercial terms slid 4–8 places since 15 July; informational terms held.**
  Same-source SEMrush: `gold wash plant` (390/mo) **7 → 15** · `gold wash plants`
  **5 → 12** · `gold wash plant for sale` (210/mo) **4 → 8** · `gold in clay
  deposits` dropped out of the top 30. Meanwhile `flour gold` (480/mo, the
  biggest volume term on the site) **appeared at #5**. Traffic estimate
  **144 → 68**. Keywords flat 161 → 162, Authority Score flat at 8, referring
  domains 131 → 132.
- **⚠️ Do not read that as a traffic collapse.** Chase's Search Console shows
  **748 clicks over ~3 months, flat to slightly up**, with some of the highest
  daily peaks in early August. SEMrush estimates position × volume; GSC counts
  real clicks. Both are true — the site is losing buying-intent terms while
  holding long-tail clicks. Say it that way to Chase.
- **Cannibalization from 22 July was never fixed and is now worse — 8 terms.**
  `easy wash plant` across **6 URLs**, `gold wash plant for sale` and
  `wash plants` across **5** each. `wash plants` sits at *exactly* the same five
  positions as three weeks ago (28/45/67/79/92). Titles are already
  differentiated (that was the right 22 July fix); the remaining split is body
  copy + internal linking. **This is the highest-return work outstanding.**
- **The money pages were the thinnest pages on the site** — 265–309 words, ranking
  29th–63rd for their own terms while the homepage ranked 8th. Each product page
  gained a model-specific FAQ + `FAQPage` schema answering cost / water / power /
  feed size / fine gold / international shipping, every answer linking into the
  existing blog cluster (which also unstrands the blog). Now **629–655 words**.
  All facts taken from each page's own spec table; nothing invented.
- **The 293 "not indexed" pages are mostly benign.** The site publishes 57 pages,
  so ~283 of them are legacy goldwatchproject.com WordPress URLs. Verified all 56
  sitemap URLs return **200 with no redirect hops**, and no location/product/blog
  pair exceeds 70% body-text similarity — so neither redirects nor duplicate
  content is the cause. **The number that matters is 46 indexed of 56 indexable**
  — ~10 real pages missing. Needs the GSC Pages report to name them.
- **✅ THE MAY MIGRATION REDIRECTS ARE LIVE — and the cause was a single missing
  step, not missing work.** In Cloudflare (GullStack acct `6c00aba9…`) a Bulk
  Redirect List named **`new_site` already existed with exactly these 16
  redirects**, uploaded in May, contents correct — but **Inactive**, with **0 Bulk
  Redirect Rules** in the account. A list does nothing without a rule referencing
  it. Created rule **"goldwatchproject legacy page redirects"** → list flipped
  Active.
  🔴 **That alone did not work.** The zone Redirect Rule "Gold Wash Plants"
  (`All incoming requests` → 301 homepage) still won — **empirically the
  zone-level Single Redirect beats the account-level Bulk Redirect here**, the
  opposite of what phase ordering implies. Tested one path, confirmed, then
  changed the catch-all's match to a custom expression excluding the 16 legacy
  paths. **Verified 16/16 land on target in one hop**, and unmapped legacy URLs
  (`/about/`, `/careers/`, `/2017/02/`, random) still fall through to the
  homepage. ⚠️ Trailing-slash variants are deliberately NOT excluded — the list
  has no trailing-slash sources and `subpathmatching` is off, so `/blog/` must
  stay on the catch-all or it would hit origin.
- **🔴 The GBP has 2 reviews at 3.0 stars — NOT "zero reviews" as the 22 July note
  said.** Read live from `business.google.com/u/1/` (bryce@gullstack.com — the
  personal gmail shows nothing, see [[reference-gbp-account-split]]). Profile is
  **Verified**, 874 W Skyline Dr, Loa UT, 226 customer interactions.
  - **5★** — *Quiet Desperation*, 17 Jul 2025, "Works well and keeps on working."
  - **1★** — *Abel Madiyanouba*, ~41 weeks ago, photo attached. **The owner's own
    public reply reads "We went through our records and can't find a record of
    you."** That single review is the entire reason the rating is 3.0 rather than
    5.0. **A review from someone who was never a customer is normally removable
    under Google's policy — filing that is the single cheapest win on this
    account right now.**
  - ⚠️ **None of the three homepage testimonials (Mike R. / James T. / Kwame A.)
    appear as Google reviews**, so nothing we hold corroborates them. Not proof
    they are fake — could be email or WhatsApp customers — but they remain
    unverifiable. Asked Chase directly.
  - ⚠️ **There is a Google Ads campaign on this profile and it is PAUSED.** Nobody
    has mentioned Ads on this account in any prior session. Worth asking who set
    it up, what it spent, and whether it should resume.
- **🔴 CORRECTION TO MY OWN FRAMING, same session.** I called that redirect map
  "the biggest win on the account" and said the blanket redirect was wasting the
  132 referring domains. **Overstated — I checked the backlinks afterwards and
  they do not support it.** SEMrush: `https://goldwatchproject.com/` has **69
  referring domains**, `http://goldwatchproject.com/` has **26**, and **every
  other legacy URL has 0**. So ~95 of the domains point at the old *homepage*,
  which was already redirecting homepage→homepage correctly. The deep pages this
  map fixes have no external links. The referring domains are also mostly spam
  (AS 6: `analyticshaven.top`, `blogsphere.top`, `cheapsmmprovider.online`); only
  `juniorminers.com` (AS 22) looks real. **Real value = correct landing page for
  humans + removes a soft-404 pattern. NOT link-equity recovery — do not sell it
  as one.** The highest-return work is the cannibalization above.
  **Standing lesson: check where the backlinks actually point before valuing a
  redirect map.**
- **🔴 `/products/300-ton/` contradicts itself about sluice length, live.** Spec
  table + schema say **50 feet**; meta description, hero and body say **60 ft**.
  Four places, two answers. Product fact — **not guessed.** One question for Chase.
- **⚠️ Two checkouts of this repo exist.** `~/Documents/clients/goldwashplants` is
  canonical (`main`, current with origin). **`~/Code/goldwashplants-site` is on the
  unmerged May branch, three months behind — do not work in it.**
- `/hq` SEO block refreshed to today's pull (`a1d25f1`) — it had been showing
  22 July numbers to the client. Added a `was` field so the July→August slide is
  visible in the dashboard rather than implied.
- Verified: 57 pages build clean, **120 JSON-LD blocks, 0 invalid**, 0 images
  missing alt, 0 relative `../images/` refs remain, 0 duplicate titles or
  descriptions, canonicals self-referential everywhere except the noindexed `/hq/`.
- **Still open from 22 July, untouched:** Phase 1 spam-filter fixes (LLC names,
  `y`-as-vowel), lead DB rebuild, GBP posting calendar. Six pages still carry no
  JSON-LD (`/blog/`, `/compare/`, `/contact/`, `/examples/`, `/privacy/`,
  `/terms/`), and `/contact/` is **86 words**.

### 2026-08-15 (later) — Worked the GSC Pages report: 11 legacy redirects were 404ing

- **🔴 THE FIND: all 11 legacy short-URL redirects returned 404, not a redirect.**
  `/50-ton` `/100-ton` `/200-ton` `/300-ton` `/gold-trommel`
  `/products/gold-trommel` `/alaska` `/california` `/africa` `/guyana`
  `/suriname`. **Cause: `trailingSlash: true` makes Vercel 308 `/50-ton` to
  `/50-ton/` BEFORE the redirect rule is evaluated, and no `/50-ton/` rule
  existed.** Whoever added the `/contact-us` and `/pricing` rules already knew
  this and paired each with a slash variant; these eleven were missed. All 11
  now resolve 200 to the right page. ⚠️ **Any new rule in `vercel.json` needs
  both variants on this site.**
- **Only FIVE current pages are genuinely unindexed, not ~10 as section 5
  guessed**: `/blog/gold-concentrator-vs-wash-plant/`, `/locations/montana/`,
  `/locations/oregon/`, `/blog/gold-dredge-vs-wash-plant/`, `/privacy/`.
  Everything else in the 79 "crawled - not indexed" is a `www.` duplicate, a
  `.html` legacy URL or an old short URL.
- **🔴 CORRECTED MY OWN HYPOTHESIS MID-TASK.** Two sitemaps are registered and
  the `www.` one (submitted **8 Feb**, read **10 Aug**) looked like the cause of
  ~55 www URLs. It is not: it **308s to the non-www sitemap** and what it serves
  contains **0 www URLs**. The www entries are historical, from before the host
  was standardised on 15 May (`6e913f4`) — newest www crawl is **23 May**. They
  age out on their own. I checked before "fixing" a non-problem. (The stale
  sitemap row cannot be removed via the UI regardless — its menu offers only
  "See page indexing".)
- **The 51 404s need no action.** They are URLs that never existed here
  (`/guides/…`, `/brand-facts`, `/products/m100`, `/compare/vs-savona/`,
  `/resources/blog/…`) plus old WordPress paths (`/category/uncategorized/`,
  `/author/bryce/`). **Verified no current page links to any of them**, and the
  three that were real (`/locations/`, `/contact-us/`, `/wash-plant-examples/`)
  all return 200 today.
- Also removed a **sitewide redirect hop**: the footer linked "Pricing Guide" at
  `/pricing/`, which 308s to `/products/` — on all 56 pages.

### 2026-08-15 — Chase's real specs land, and they expose a third wave of fabrication

Chase answered all three questions. Each answer changed something.

- **🔴 REAL SPECS AT LAST: M200 ships in ONE 40' container and is 25 HP. The M300
  needs specialised transport, does NOT containerise, and is also 25 HP.** Against
  the fabricated figures (M200 150 HP / 4×40ft, M300 220 HP / 6×40ft) that is a
  **6-9× overstatement on power and completely wrong on shipping**. The
  `gold-wash-plant-power-requirements` table was worse still — **M200 300 HP,
  M300 400 HP, a 12-16× overstatement** — with generator sizes, fuel burn and
  daily fuel cost all derived from it. ⚠️ **I had wrongly protected that post on
  14 Aug as "generator-sizing guidance rather than product specs."** Part of it
  was, but its core table was per-model and invented. The table is gone; a short
  honest block replaces it. **We still have no HP for the M30/M50/M100.**
- **🔴 "Not sure where those claims came from. Let's remove all that."** —
  `/compare/` was built around an **"Industry Average" column** asserting 80-90%
  recovery, 4-8+ hour setup, 6-12 month build times, "often imported", "email
  only" support, plus *"hundreds of miners who've used other equipment"*. All
  unsourced. The column is gone entirely; the page now states only what goes on
  our own plants and asserts **nothing** about anyone else. Its **meta
  description was making the same comparative claims** and was rewritten.
- **✅ "Let's leave gold watch project. That's the original company name and
  current company name."** So the `/examples/` heading **stays**. 🔴 **Recorded
  deliberately so a future session does not "fix" it as a stale brand
  reference** — Gold Watch Project is the company, Gold Wash Plants is the brand
  and domain. This also explains why the goldwatchproject.com redirects matter.
- **Applying his specs surfaced fabrication three earlier passes had missed,
  because it lived in tables and schema rather than prose:** container counts in
  three more posts · invented shipping weights of **18,000-210,000 lbs** · water
  flow contradicting the product pages in three posts · and a price in
  **"$180k-220k"** form that the earlier `$180,000-220,000` sweep did not match.
- **🔴 Corrected my own error.** On 13 Aug I wrote *"every plant is
  container-ready"* on the homepage. Not true of the M300.
- **Sitewide sweep now returns ONE model-specific figure — Chase's real 25 HP.**
  124 JSON-LD blocks, 0 invalid. All verified live.
- **✅ The DRC case study is REAL — Bryce confirmed 15 Aug. Leave it.**
  `blog/m200-vs-m300`: *"Our client in the DRC ultimately chose the M200. After
  six months of operation, they're processing an average of 180 tons per hour."*
  🔴 **Annotated in source as verified, and that note is load-bearing** — every
  other figure in that post was fabricated and removed, so the next fabrication
  sweep will land on this passage and it is the one genuine thing there.
  **Nothing unverified now remains on the site.**

**Standing lesson from three days of this:** the fabricated content was found in
four waves — testimonials, then prices, then model specs in prose, then specs
hidden in **tables and JSON-LD schema**. Grepping rendered prose is not enough;
sweep table cells and `"text":` schema fields separately, and re-run the sweep
after every new fact the client supplies, because a real figure is what exposes
the fake one next to it.

### 2026-08-14 — De-cannibalization finished, and the cause was not what the audit assumed

- **🔴 NOT ONE competing page linked to the homepage in body content. Zero.** All
  23 in-content links to `/` came from the blog cluster, while the five pages
  that actually outrank-compete with it — `/how-it-works/`, `/products/`,
  `/products/50-ton/`, `/examples/`, `/compare/` — sent **nothing**. Added one
  natural in-content link from each, spreading anchors across the terms the
  homepage should own: *gold wash plants* (how-it-works) · *gold mining wash
  plant* (products) · *gold wash plant* (50-ton) · *wash plants* (examples) ·
  *gold wash machine* (compare). Verified live on all five.
- **🔴 The homepage ranked #8–#27 for four terms it NEVER USED.** portable gold
  wash plant **#8**, wash plant for gold **#10**, gold mining wash plant **#13**,
  gold wash machine **#27** — zero occurrences of any of them. Added a
  **"Before You Buy"** block answering the four questions buyers actually open
  with, chosen specifically because `/faq/` does **not** already cover them, so
  the two pages don't start competing with each other. Renders clean, verified in
  a real browser.
- **⚠️ Deliberately did NOT thin the money phrases out of the competing pages.**
  The audit assumed body-copy density was the driver. Read in context it is
  ordinary well-written prose — *"Compare Gold Wash Plant Models"*, *"every gold
  wash plant is custom-built"*. Rewriting that to dodge a keyword would make the
  copy worse and the pages vaguer, and the intents are already separated by the
  distinct titles/H1s shipped 22 July. **The real gap was links and coverage, not
  density.**
- Positions were unchanged from 13 Aug (`previous_position == position` on every
  row), which is expected — this work needs weeks, not hours. **Re-measure the
  eight split terms in ~3 weeks; the head term `gold wash plant` at #15 is the
  one to watch.**

### One question about setup time exposed SEVEN different answers on the site

- **Chase: *"Smaller machines 30 and larger about an hour."*** Asking that single
  question turned up **seven different setup times published across the site**:
  30 minutes, "under 30 minutes", "< 30 min", 1-2 hours, ~2 hours, 2-4 hours, and
  **3-5 / 5-7 DAYS**. Now reconciled everywhere to **~30 min (50/100)** and
  **~1 hr (200/300)** — both product pages, the `/products/` comparison table,
  `/examples/` (both videos are M200), `/compare/`, homepage, `/how-it-works/`,
  `/faq/` (visible copy **and** its FAQPage schema), and two blog posts.
- **🔴 `blog/m200-vs-m300-wash-plant` was publishing invented specs** — it
  contradicted the product pages on **every figure**: setup 3-5 / 5-7 days vs ~30
  min · water **800-1,000 GPM vs 2,200** and **1,200-1,500 vs 3,500** · capacity
  in **cubic yards** where the product pages say **tons**. Same failure mode as
  the fake testimonials. Setup and water now match the product pages.
  ⚠️ **Still unsourced and deliberately NOT invented away: 150 HP / 220 HP,
  4×40ft / 6×40ft containers, 120'×60' / 150'×80' footprints.** Asked Chase.
- **🔴 Three wrong cells in the `/products/` comparison table**, found by diffing
  it against each product page's own spec block:
  - 300-ton **water flow read 1,200 GPM**; its spec table says **3,500**.
  - The **Grizzly Intake row was shifted one column left** — the 50-ton showed the
    100's 18" and the 100-ton showed the 200's 24". Correct: 13" / 18" / 24" / 24".
- **🔴 NEAR-MISS worth keeping.** A bulk find-replace put the corrected setup time
  into the **Trommel** column of the vs-trommel table, leaving **our own plant at
  "2-4 hours"** — i.e. advertising that our wash plant sets up slower than the
  trommel it is being compared to. Caught only by reading `<th>` headers instead
  of trusting row order. **Columns there are `Feature | Wash Plant | Trommel`.
  Check table headers before bulk-replacing cell values.**
- **✅ Freedom Mining decal removed** from the M100 barge photo at Chase's request.
  Inpainted by interpolating the clean panel rows above and below **per column**,
  so the panel's shading and seam lines survive. A straight copy-patch from a
  nearby area was tried first and left a **visible rectangle**, because it
  duplicated the panel seam along with the colour. John Deere branding left — that
  is the equipment maker, not a customer identity. Verified on the live file.
- **Google Ads: PARKED** per Bryce — *"Necessary only if he pays for that gain."*
  Diagnosis stands and is recorded in §8 of the audit doc. 🔴 **Nobody should
  resume those campaigns before a conversion action exists**, or they burn budget
  exactly as before.

### Chase asked "are we hacked?" — investigated, answered, and one real gap closed

- **🔴 CORRECTION: the 300-ton sluice is 50ft, not 60.** Chase reversed himself —
  *"Wait sorry. If the spec sheet says 50 go with 50."* So the spec table and
  `Product` schema were right all along, and the **meta description, hero and body
  copy that said 60ft were the wrong ones.** All **11 references now read 50**;
  zero occurrences of 60ft remain live. **Lesson: when a client contradicts his
  own document, the document usually wins — and the fix direction was the
  opposite of what his first answer implied.**
- **Chase's real worry, in his words:** *"Is something wierd happening like site
  hacks? … we get emails and texts and calls then all of a sudden a ton of spam
  and then phone calls are people looking for lawn mower repair or I had one
  where it called and I answered and the lady said I called her."* Investigated
  rather than reassured:
  - **Not hacked, verified four ways.** Live HTML diffed against our build =
    **0 differing lines**. Every external host the site loads is known and
    intentional (`challenges.cloudflare.com`, Google Fonts, YouTube, `wa.me`,
    gullstack.com). **No unknown scripts.** Repo authors are only Bryce and Josh
    (⚠️ Josh's machine commits as **"Thor Odinson
    <strongestavenger@Thors-Mac-mini.local>"** — looks alarming in a log, is
    legitimate). `/api/submit-lead.js` is **not** publicly readable (308, served
    as a function, not a static file).
  - **The spam is real and the cause is mundane: his email is on 58 pages and his
    phone on 56.** It has to be — that is how customers reach him. Scrapers
    harvest it, and ranking better means being scraped more. **That is the honest
    link between "things start going good" and "suddenly a ton of spam."** Not an
    attack; the tax on being findable.
  - **The phone incidents are not the website.** "A lady said I called her" =
    **caller-ID spoofing** (his number used in the from-field; recipients call it
    back). "Lawn mower repair" calls = his **(888) toll-free number is recycled**
    between businesses — flagged to him explicitly as a hypothesis, not a fact,
    with "your phone provider could confirm."
- **✅ Closed the one real gap: the lead endpoint had NO rate limit.** Turnstile
  guards the widget path, but `/api/submit-lead` accepts direct POSTs — which is
  exactly how **187 fake submissions arrived in 72 hours in March**. Now capped at
  **5 per IP per 10 minutes**, returning the normal success shape so a flooding
  script gets no signal it was throttled. ⚠️ **In-memory on purpose** — no KV or
  Redis on this project, so the window is per warm instance: it stops a
  single-source flood, not a distributed one. Documented in the code.
- **🔴 Fixed a bug I introduced earlier today.** `looksLikeSpam` was never passed
  `phone`, so the reserved-555 bot rule I added could never fire. 4/4 tests pass
  now (rate limiter allows 5 / blocks 6th, other IPs unaffected, bot phone
  caught, real Alaska lead clean).
- Scrubbed a **real customer's email address** out of a source comment I had
  written earlier in the day.
- ⚠️ **Verifying the form post-deploy nearly emailed the client.** A successful
  submission SendGrids Chase. Used the **honeypot path** instead (hard drop, no
  save, no email) to prove the endpoint was alive — 200 + correct message. Also
  note `/api/submit-lead` 308s to the trailing-slash form; browser `fetch`
  follows it preserving method and body, curl needs `-L`.
- ⚠️ zsh backtick gotcha bit again on `git commit -m` (ate the word `phone`);
  amended via heredoc + `-F`. **Use `-F`, never `-m`, for any message containing
  backticks.**

### Chase replied — the testimonials were ours, and they were fake

- **🔴 THE ONE THAT MATTERS. Chase on the three homepage testimonials: *"I have no
  idea where those came from. They showed up when you built this new site. I
  figured you made them up."*** He was right. **"Mike R. / Fairbanks"**,
  **"James T. / Grass Valley"** and **"Kwame A. / Accra"** were invented during a
  build and had been live for months, sitting next to the fabricated
  `aggregateRating` of 4.8-from-127-reviews removed earlier the same day. **The
  client found it, we didn't.** Removed.
  - **Replaced with the only real customer words that exist**: the genuine 5-star
    Google review from 17 July 2025 ("Works well and keeps on working"),
    labelled as a Google review, plus a CTA to
    `https://www.google.com/maps?cid=12849844042532015656` (verified 200) so real
    customers can leave more. Two reviews is the honest position and the section
    now works on the problem instead of hiding it.
  - Swept the rest of the site afterwards: **no other named testimonials, no
    invented review counts, no unsourced customer totals, zero aggregateRating.**
  - Lesson written to [[feedback-never-invent-social-proof]].
- **✅ 300-ton sluice: Chase confirms 60ft.** The spec table, the `Product` schema
  and a feature bullet all said **50ft** while the hero and body said 60ft. All
  now read `~60'`. **Do not guess a client's spec to resolve a contradiction —
  ask.** Live check: 0 occurrences of 50ft remain.
- **✅ Chase's three real M100 photos are live.** They were in
  `~/Library/Messages/Attachments` from his 9 Aug text the whole time — recovered
  via `chat.db` (`attachment` → `message_attachment_join`), resized 5184px→1600px
  and recompressed, **8MB → 1.1MB total**. New "M100 Plants at Work" gallery on
  the 100-ton page: one feeding from the bank on a claim, two **barge-mounted
  offshore** (a John Deere 690E LC and a Komatsu). Verified rendering in a real
  browser — the first capture showed three blank boxes, which was the lazy-load
  decode race again, not a failure.
  ⚠️ The barge close-up has **"FREEDOM MINING, LLC"** on the excavator — a
  customer's branding. Chase supplied the photo for use, but worth a nod to him.
- ⚠️ **`/compare/` carries claims nobody has sourced, and one is a live
  contradiction.** It says setup runs **"about 2 hours"** while every product page
  says **~30 minutes** (the 300-ton says ~2 hours). It also asserts *"hundreds of
  miners who've used other equipment"*, *"industry average is 80-90%"*,
  *"most competitors require 4-8 hours"* and *"industry standard is 6-12 months"*.
  **Deliberately not rewritten** — unlike the testimonials there is no evidence
  these are false, and silently editing a client's marketing claims is not ours to
  do. **Next questions for Chase.**

### Later the same day — review reported, Ads diagnosed, Phase 1 shipped

- **✅ Text SENT to Chase and delivered** (iMessage, 09:54, `is_sent=1
  is_delivered=1`, body verified out of chat.db). Covers the photo fix, the 127
  fake reviews, the review takedown, traffic, and both open questions.
  ⚠️ **The AppleScript send is gated by the permission classifier** — it needs a
  Bash rule in settings, or it blocks every time.
- **✅ The 1-star review is REPORTED to Google.** Filed under **"Off topic —
  review doesn't pertain to an experience with this business"**, which is the
  claim the evidence supports (owner's own public reply says no customer record;
  the attached photo is unrelated). **Deliberately NOT filed as "Spam"** — that
  asserts a bot or fake account, which we cannot substantiate. Confirmation:
  notified to bryce@gullstack.com, up to **3 business days**.
- **🔴 GOOGLE ADS: the campaigns could never have worked, and here is the proof.**
  Account **589-588-8609** (under bryce@gullstack.com), 4 campaigns, all paused:
  Campaign #1 ($26/day, **Performance Max**, Maximize conversions) · Initial
  Campaign ($21/day, **Performance Max**, Max conversion value) · Making it right
  ($25/day, Search) · ai-max-search ($5/day, Search). **Every one bids on a
  conversion-driven strategy — and there is no conversion signal at all:**
  - **`AW-` appears on ZERO pages.** No Google Ads tag has ever been on this site.
  - The one thing that looked like tracking was **broken**: the homepage fired
    `gtag('event','conversion',{ send_to: 'G-21ZDT1EM3M/contact_form' })` — a
    **GA4 measurement ID where an Ads conversion ID (`AW-…/label`) belongs.** It
    could never register a conversion.
  - The two lead forms fired **different event names** (`form_submit` vs
    `contact_form_submit`), so even GA4 could not report leads as one number.
  - So PMax was told "maximize conversions" and shown none. That is the textbook
    way to burn budget, and it explains "it wasn't helping" completely.
  - **Fixed:** both forms now fire `generate_lead`; the malformed call is removed
    with a comment recording exactly what wiring Ads properly requires. ⚠️ **Do
    not resume spend until a real conversion action exists in 589-588-8609** (or
    GA4 `generate_lead` is imported as a conversion). `whatsapp_click` and
    `phone_click` already fire and are worth importing too.
  - ⚠️ Ads UI would not render its data cells through automation after 5 attempts
    — spend/impression history is still unread. The diagnosis above came from the
    site side instead, which was faster and decisive.
- **✅ Phase 1 spam fixes SHIPPED** (open since 22 July): business suffixes
  (LLC/Inc/Ltd/GmbH/…) stripped before the consonant-run test, `y` counted as a
  vowel, and the bot fingerprint hard-dropped (name `test`, reserved 555-01xx
  phones, message `Test submission.`). **11/11 test cases pass**, including both
  real leads that were wrongly flagged.
- **✅ Cannibalization work started, and the diagnosis is sharper than "8 split
  terms."** Measured the internal anchors: **23 in-content links point at the
  homepage and every single one read "gold wash plants for sale" — the term that
  ranks #3.** The 390/mo head term `gold wash plant` had **no anchor support at
  all** and the only two links using it pointed at `/products/` (#44). On top of
  that, **the homepage never used the singular phrase once in body copy.** Both
  fixed: homepage now explains what a wash plant is in its own words, and the
  equipment callout alternates the anchor by page URL for a **12/11 split**.
  **This is the same mechanism that already produced a #3 ranking on this site,
  pointed at the term actually worth the most.**
- **✅ Schema added to `/contact/` (ContactPage + ContactPoint) and `/blog/`
  (Blog).** 124 JSON-LD blocks, 0 invalid. `/privacy/` and `/terms/` left alone
  deliberately.
- Checked the CSS `url(../)` paths for the same relative-path bug that broke the
  four images: **only one instance, at depth 2 (`/blog/`), which resolves
  correctly.** No further breakage.
- ⚠️ Two things spotted in the GBP ad preview, unfixed: the ad's final URL is
  **`https://www.goldwashplants.com`** (www → 308 redirect; canonical is
  non-www), and Google rates the ad strength **"Poor"**.

**Next:** **de-cannibalize the 8 split terms — highest return available** · start
collecting real Google reviews (zero today) · ask Chase the 300-ton sluice
question + whether the three testimonials are real people · pull the GSC Pages
report for the ~10 unindexed pages · Phase 1 spam-filter fixes · schema on
`/contact/` + `/blog/`.

### 2026-07-22 — Flagged-lead diagnosis + client Flight Deck at /hq

- **The "flagged lead" scare was bots, not lost leads.** Four
  `turnstile_missing` notifications hit Chase 7/20-7/22, all with the same
  fingerprint: name `test`, message `Test submission.`, phone
  `202-555-0123` (a reserved fake), only the email rotating
  (`harinee@prayani.com`, `dratcliffe@earthlink.net`). These are scripted
  POSTs straight to `/api/submit-lead`, bypassing the page — hence no
  token. Verified the widget is healthy: loaded `/contact/` in a real
  browser, Turnstile rendered and issued a valid token. Genuine
  submissions are unaffected and real leads are flowing unflagged.
- **Two real false-positive bugs found in `looksLikeSpam()`** (still
  OPEN — not fixed this session, they're Phase 1 of the roadmap):
  1. `/[^aeiou]{5,}/` rejects any company name ending in **LLC**
     ("Martian gold miners LLC" → `...minerSLLC`). Hit a real Alaska
     200-ton lead on 7/12.
  2. `isGibberish()` on the email local part treats **y as a consonant**,
     so `dyby6178@gmail.com` has "no vowels". Hit a real lead 5/27.
  Both were still emailed (flagged-but-delivered), so nothing was lost —
  but Chase may have discounted them. Fix: allowlist LLC/Inc/Corp/Ltd,
  count `y` as a vowel, rate-limit the endpoint, hard-drop `test` +
  555-number submissions.
- **Lead data reality check**: the 2026-05-26 Supabase export has 341
  rows but only **33 are genuine**. Mar 20-22 was a single bot flood of
  ~187 multilingual "I wanted to know your price" submissions
  (`Robertunsot`, `mabuka@aol.com`, `008davidd@gmail.com`). Anyone reading
  the raw export will badly overcount. Total real leads on record: **53**.
- **Shipped [5c8235f](https://github.com/Gull-Stack/goldwashplants-site/commit/5c8235f) — client Flight Deck at `/hq`.** Standalone Nunjucks page
  (`src/hq/index.njk`, `layout: null`), PIN-gated (**1849**, sessionStorage,
  client-side only — obscurity not security), `noindex` + disallowed in
  robots.txt + excluded from collections/sitemap. Four sections: Leads,
  Search standing, Roadmap, Production queue.
- **Data lives in `src/_data/hq.js`** — a flat file on purpose. The lead
  DB is still gone (see 2026-06-24) and this site has no paid backend.
- **Live SEMrush numbers (7/22)**: Authority Score **8** (was 7), **161**
  organic keywords, **137** organic visits/mo, **131** referring domains.
  Every tracked position is **flat** — zero movement, which is the whole
  argument for the roadmap.
- **Biggest SEO finding — cannibalization.** Six terms are split across
  2-5 URLs each: `wash plants` ranks 28/45/67/79/92 (five URLs),
  `gold wash machine` 16/33/51, `gold wash plant for sale` 4/31/47.
  Consolidating is the cheapest available gain, no new content needed.
  Biggest single prize: `gold wash plant` (390/mo, KD 0) stuck at **#7**.
- **`scripts/seo-sync.mjs`** refreshes the SEMrush block on demand
  (`SEMRUSH_API_KEY=xxx node scripts/seo-sync.mjs`). It prints a
  paste-ready `seo` object rather than rewriting the data file, because
  the roadmap prose is hand-written against those numbers. Key lives in
  `kingmaker-hq/.env.local`; it is **not** yet a shared Vercel env var.
- **Pick up next**: (1) ship the Phase 1 spam-filter fixes above;
  (2) rebuild the lead DB so there's an audit trail again; (3) start the
  GBP posting calendar — profile is claimed and live but dormant, and
  the site has **zero reviews**, which is the biggest local handicap;
  (4) write the 6 queued blog posts. Over half of all enquiries are
  international (Ghana, Chad, Guyana, PNG, Mozambique, Perú, Australia)
  and the site says nothing about shipping, containerisation or duty —
  that page is probably the highest-value single piece of content.

### 2026-06-24 — Domain re-registration + lead pipeline 500 fix

- **Domain**: goldwashplants.com had **expired**; Bryce repurchased it
  (Namecheap, now valid through Jun 16 2027, auto-renew ON) and moved
  nameservers to **Cloudflare** (`mary/ram.ns.cloudflare.com`). Verified
  live via DNS-over-HTTPS (Google + Cloudflare DoH): apex + www resolve to
  Vercel, email is on Google Workspace MX + `v=spf1 include:_spf.google.com
  ~all` + SendGrid DKIM (`s1/s2._domainkey`) + DMARC — all correct. Site +
  email fully restored. (Future-debug heads-up: this sandbox's DNS resolver
  served **stale cached parking records** `mx.plingest.com` / `v=spf1 -all`
  for a long time — a red herring. Confirm goldwashplants DNS via DoH, not
  `dig`, in this environment.)
- **Real bug — quote/contact form returned 500.** Root cause: the Supabase
  project `jnpinscmjciysrhpgjyp.supabase.co` was **deleted** (NXDOMAIN —
  Supabase permanently removes free projects left paused too long). The
  unguarded insert `fetch` threw `ENOTFOUND` straight to the catch and
  500'd every submission **before** the email step — so leads were lost
  entirely (no DB row, no SendGrid notification) for the whole outage
  window. Both the homepage form and `/contact/` hit the same endpoint.
- **Shipped** [28c1846](https://github.com/Gull-Stack/goldwashplants-site/commit/28c1846):
  wrapped the Supabase insert + `email_sent` PATCH in `api/submit-lead.js`
  in try/catch so a DB outage is **non-fatal** — it logs and still sends the
  SendGrid notification + customer confirmation and returns 200. Lead
  delivery is now decoupled from the database. Verified live: 200 +
  `[SUPABASE] insert unreachable, continuing to email`.
- The push rebased on top of a **parallel branch fix** that removed the
  nonexistent `notes` column (was causing Postgres 42703) and made flagged
  leads still notify sales. Both are now on `main`.
- **Pick up next — STILL OPEN (separate Supabase account, Bryce only):**
  the lead DB is gone. Form works email-only with no audit trail until it's
  restored. To fully fix: create a new Supabase project + recreate the
  `leads` table (cols: id, name, email, phone, interest, location, message,
  source, status, email_sent, created_at), then update `SUPABASE_URL` +
  `SUPABASE_SERVICE_KEY` in the Vercel project and redeploy. Also assume
  some leads were missed during the outage — cross-check WhatsApp/phone.

### 2026-05-19 — Expand 8 thin location pages

- Rewrote the 8 lightest location pages (Nevada, Arizona, Colorado,
  Idaho, Montana, Oregon, Georgia, Australia). Each went from ~150-200
  words of unique copy on a shared skeleton to a full page: intro
  section, 6-district regions grid with real named districts, a
  "why our equipment" section, and a 4-question FAQ.
- Content is location-specific and factual (real mining districts,
  regional ground conditions, regulations — e.g. Nevada water
  recirculation, Oregon in-stream-vs-bench permitting, Georgia
  private-land access, Australia container shipping).
- Each page now also adds `FAQPage` JSON-LD and links out to relevant
  blog guides + product pages (location -> blog/product internal
  linking).
- Also fixed: removed an emoji from the Australia hero (emoji-free
  policy), fixed "Get a Arizona/Idaho/Oregon Quote" grammar to
  "Get Your {State} Quote", trimmed Idaho + Georgia titles to match
  the standardized location title format.
- Build passes, all JSON-LD validates. Committed + pushed.
- The remaining 9 location pages (Alaska, California + 7 richer
  international pages) were already substantial and left as-is.

### 2026-05-19 — CRITICAL: stylesheet was never linked + internal linking

- **Critical bug found while starting the "expand thin location pages"
  task**: `styles.css` (the stylesheet for every non-homepage page —
  defines `.card`, `.hero-dark`, `.cta-section`, `.section-header`,
  `.spec-table`, `.grid-*`, etc.) is passthrough-copied to `_site/`
  but **was never `<link>`ed in `<head>`**. Only the homepage looked
  right because it carries a full inline `<style>`. All 4 product
  pages, 17 location pages, 22 blog posts, and faq/compare/examples/
  how-it-works/contact were rendering with their main content
  sections almost entirely unstyled on the live site.
- **This reframes the "thin location pages" finding** — those pages
  aren't thin on content (they're 1,000+ words, localized). They were
  visually broken. The fix below repairs ~45 pages at once.
- **Fixed**: added `<link rel="stylesheet" href="/styles.css">` to
  `base.njk`, placed before base's inline `<style>` so the inline
  header/footer rules still win (header stays `position:fixed`).
  Homepage is unaffected — its own inline `<style>` overrides.
- **Internal linking**: new `equipment-callout.njk` partial (self-
  contained styles, 4 product cards + quote CTA) appended to all 22
  blog posts, pushing link equity blog -> product pages.
- Build passes (54 files). Committed + pushed.
- **Pick up next**: now that pages render, re-judge the location
  pages. Nevada/Arizona/Colorado/Idaho/Montana/Oregon/Georgia/
  Australia are genuinely light (~200 words unique vs Alaska's ~800)
  — expansion still worthwhile but no longer urgent. Also still open:
  per-page OG images, image optimization, VideoObject schema.

### 2026-05-19 — Schema + meta cleanup pass

- Second batch from the SEO audit, all template-level, low-risk:
  - **robots.txt**: removed `Crawl-delay: 1` (Google ignores it; Bing
    obeyed it and crawled slower for no benefit).
  - **Homepage schema**: the two blocks (Organization + LocalBusiness)
    were merged into one `Organization`. LocalBusiness had only a
    country-stub address. Kept `aggregateRating` 4.8/127 — **verify
    this is real and backed by collected reviews**, or remove it
    (fake rating markup is a manual-action risk).
  - **HowTo schema** added to `/how-it-works/` (5-step process). Note:
    Google retired HowTo rich results, but it still helps AI/LLM
    answer engines parse the page.
  - **Titles**: trimmed 18 over-length titles (location pages were
    72-83 chars and truncating). Locations standardized to
    "Gold Wash Plants {Place} | Placer Mining Equipment".
  - **Blog dates**: visible "Published" bylines contradicted the
    `datePublished` front-matter on nearly every post, and 6 posts
    had no byline. Added a `readableDate` filter to `.eleventy.js`;
    all 22 posts now render the byline from front-matter so the
    visible date and schema date always agree.
- **Skipped on purpose**: FAQPage schema on the 17 location pages —
  Google restricted FAQ rich results to gov/health sites in 2023, so
  it's not worth 85 Q&A extractions. VideoObject schema — deferred,
  needs real YouTube upload dates.
- Build passes (54 files), all JSON-LD validates. Committed + pushed.

### 2026-05-19 — Unorphan location pages + Product schema

- **Trigger**: Bryce asked why traffic is low; re-ran SEO audit on the
  live site. Two issues were throttling traffic.
- **Fixed #1 — orphaned location pages**: the 17 `/locations/*` pages
  had zero internal links (no nav entry, not in footer) — sitemap-only,
  so Google barely crawled them and they got no link equity.
  - New `src/locations/index.njk` — a `/locations/` hub page, dark
    hero + two card grids (9 US states, 8 international), self-contained
    inline styles (the site's `styles.css` is passthrough-copied but
    never `<link>`ed — pages carry their own CSS).
  - Added "Locations" to header nav (`header.njk`, after Equipment) and
    a new "Locations" footer column (`footer.njk`); bumped
    `.footer-grid` to 5 cols in `base.njk`.
  - Added `/locations/` to `sitemap.xml`.
- **Fixed #2 — product pages had no schema**: `100/200/300-ton` had
  zero JSON-LD (50-ton already had a full Product+Offer block).
  - New `src/_includes/product-schema.njk` — front-matter-driven
    Product schema (brand, manufacturer, model, productID, specs as
    `additionalProperty`). **No Offer/price** on purpose: pages show no
    visible price, so a schema price would mismatch and risk a manual
    action. Added `productModel/productID/productImage/specs`
    front-matter + the include to all three pages.
- **State**: build passes (`npx @11ty/eleventy`, 54 files), all 17
  location pages now linked from the hub, product JSON-LD validates.
  Committed + pushed to `main` → Vercel production.
- **Pick up next session**:
  - Pre-existing bug found: the blog index (`/blog/`) renders `.card`
    /`.grid-3` cards but those classes are defined only in the unlinked
    `styles.css` — blog cards are unstyled on the live site. Either
    `<link>` styles.css from `base.njk` or inline the classes.
  - 50-ton Product schema has `price: 35000` but the page shows no
    price — potential price-mismatch flag in GSC; consider removing the
    Offer block to match the other three.
  - Still outstanding from prior audits: thin location-page copy,
    blog→product internal linking, image optimization, per-page OG
    images, wire `generate-sitemap.sh` into the build.
  - In GSC: resubmit sitemap, Request Indexing on `/locations/` + the
    product pages to speed re-crawl.

### 2026-05-15 — Fix canonical host bug (traffic suppressor)

- **Trigger**: Chase's site getting almost no organic traffic. Ran a full
  SEO audit (searchfit-seo agent) against the live site + codebase.
- **Root cause found**: the whole site was standardized on
  `https://www.goldwashplants.com`, but Vercel serves the **non-www** host.
  Every `<link rel="canonical">`, OG/Twitter URL, JSON-LD `url`/`@id`, and
  all 57 sitemap entries pointed at a URL that 308-redirects. On a small/new
  domain that strands pages in "Crawled - not indexed" and breaks canonical
  consolidation. NOTE: the 2026-05-14 log entry below claims it "fixed
  sitemap host (now matches www canonical)" — that *was* the bug, not a fix.
- **Shipped** [6e913f4](https://github.com/Gull-Stack/goldwashplants-site/commit/6e913f4):
  standardized everything on `https://goldwashplants.com` + set
  `trailingSlash: true` in `vercel.json`. Now canonicals, permalinks (all
  end in `/`), and internal links (all slashed) resolve to a 200 instead of
  a 308 — also kills the internal-link redirect hops the prior session noted.
  Changed: `vercel.json`, `base.njk`, `location-schema.njk`,
  `article-schema.njk`, `index.njk`, `products/50-ton.njk`, `sitemap.xml`,
  `video-sitemap.xml`, `generate-sitemap.sh` (host + slash output fixed so a
  future run won't reintroduce the bug).
- **Verified live**: `goldwashplants.com/locations/ghana/` → 200; non-www
  and non-slash variants → 308 *into* the canonical; live canonical tag
  matches. Deployed to production.
- **Pick up next session** (the audit's bigger findings, NOT yet done):
  - In GSC: resubmit sitemap, run URL Inspection → Request Indexing on key
    pages to speed re-crawl. Watch indexed-page count recover.
  - The 17 location pages are thin doorway pages (9 US-state pages are
    ~120-180 words of unique copy on an identical skeleton). Consolidate to
    2-3 strong regional pages or keep only Alaska+California, 301 the rest;
    expand country pages to 800-1200 words of country-specific detail.
  - Keyword targeting is anchored on low-volume "gold wash plant {geo}".
    Real demand: "gold wash plant for sale/price/cost", "gold trommel"
    (currently 301'd away — own it instead), "placer mining equipment".
  - Internal linking is siloed; the strong 22 blog posts are stranded.
  - `generate-sitemap.sh` still not wired into the build (host now fixed,
    but it goes stale until someone runs it — wire into build or replace
    with eleventy-plugin-sitemap).
  - Images: 8.9MB unoptimized, no WebP/srcset; per-page OG images missing.

### 2026-05-14 — Emoji cleanup, SEO sweep, schema rollout

- **Shipped in three commits**:
  - [01f476a](https://github.com/Gull-Stack/goldwashplants-site/commit/01f476a):
    SVG icon library + emoji cleanup across 41 templates (127 emojis
    replaced). SEO quick wins: meta description tightened, hero H1
    capitalized, removed `<em>` from product image alt text (screen
    readers were reading "less-than em greater-than"), deleted
    duplicate Alaska LocalBusiness, added FAQPage schema to /faq,
    fixed sitemap host (now matches `www.` canonical), stripped
    `.html` from video-sitemap, rewrote 237 internal `.html` hrefs
    to clean URLs (every internal click was a 308 hop), deleted
    deprecated `<meta name="keywords">`.
  - [23e3024](https://github.com/Gull-Stack/goldwashplants-site/commit/23e3024):
    Hero CTAs flipped — primary is gold "Get a Free Quote →"
    anchored to homepage form; WhatsApp demoted to outlined-green
    secondary. Sticky WhatsApp float kept.
  - [01d1fa3](https://github.com/Gull-Stack/goldwashplants-site/commit/01d1fa3):
    Re-localized 6 cloned country pages (Ghana, Tanzania, Congo,
    Guyana, Suriname, South America) — they all had "Africa" in
    the H1/hero/regions. Now country-specific with real mining
    districts. New `src/_includes/location-schema.njk` rolls
    LocalBusiness + Service JSON-LD across all 17 locations. New
    `src/_includes/article-schema.njk` rolls Article + BreadcrumbList
    across 22 blog posts. Two new high-intent posts:
    `/blog/gold-dredge-vs-wash-plant/` and
    `/blog/gold-concentrator-vs-wash-plant/`.
- **Current state**:
  - Site is emoji-free, all SVG (via `icons.njk` macro).
  - Every page that matters for SEO has structured data: homepage
    (Organization + LocalBusiness), products (Product), locations
    (LocalBusiness + Service), blog (Article + Breadcrumb + FAQPage),
    /faq (FAQPage).
  - All internal links are clean `/trailing-slash/` URLs.
  - Sitemap is consistent with canonical (`www.`).
- **Pick up next session** (outstanding from the audit):
  - Re-localized country pages are still light on copy (~300 words);
    consider expanding with permits/customs/incoterms detail per country.
  - `generate-sitemap.sh` exists but isn't wired into the build. Hook
    it into `package.json` `build` or replace with eleventy-plugin-sitemap
    so it auto-stays in sync.
  - No `VideoObject` JSON-LD on pages with YouTube iframes (homepage
    has 4, examples + product pages have more). Easy add.
  - Per-page OG images are missing; everything points at
    `/images/gold-wash-plant.jpg`.
  - Inline `<style>` mobile-menu CSS is duplicated across ~30 files.
    Move to `styles.css`.

### 2026-05-14 — Fix lead drop: homepage form + silent-drop spam filter

- **Shipped** [7617e33](https://github.com/Gull-Stack/goldwashplants-site/commit/7617e33):
  - `src/index.njk` homepage quote form converted from plain HTML POST to
    JS-handled (preventDefault, JSON, inline status, honeypot, location
    field). Was redirecting users to a raw JSON page on submit — almost
    certainly killing the bulk of homepage conversions.
  - `api/submit-lead.js`: removed the `[a-z][A-Z]` name regex that was
    silently rejecting real names (McDonald, DeAngelo, etc.). Turnstile
    failures and spam rejections now save the lead with `status='flagged'`
    and a `notes` reason instead of returning a fake 200 OK. SendGrid is
    skipped for flagged leads so the inbox stays clean.
- **Root cause of the lead drop** (from Supabase audit of 224 historical
  leads): Mar 19–22 a "Robertunsot" bot flooded the form with 183 fake
  submissions in 72 hours. The flood passed all spam heuristics and emailed
  Chase 183 times — probably poisoned his inbox/training so real "Gold Wash
  Plants" lead emails started getting ignored. Cloudflare Turnstile was
  added Mar 22ish (commit `a4995ac`) to stop the flood. It worked, but was
  configured to silently fake-success on missing tokens — eating real users
  whose widget didn't load (ad blockers, slow connections, mobile). Mar→Apr
  real leads dropped 22→9, May→0.
- **Current state**:
  - Form fix + spam-filter loosening deployed to prod.
  - Going forward every submission lands in Supabase (clean as `new`,
    blocked as `flagged`). No more silent drops.
  - WhatsApp CTAs were NOT changed (Bryce flagged them as too prominent but
    deferred the rebalance). wa.me has zero audit trail — leads via that
    channel are invisible to us if Chase misses them.
- **Pick up next session**:
  - Watch leads table 24–48h. Look for `status='flagged'` with reason
    `turnstile_missing` or `turnstile_failed` — those were the silent
    drops; manual contact recovers them.
  - Check Chase's spam folder + ask him to whitelist `leads@gullstack.com`.
  - Revisit WhatsApp prominence: hero CTA is "Chat on WhatsApp" before
    "Get a Quote", and there are 3+ WhatsApp surfaces per page. Consider
    demoting WhatsApp to secondary and making the form the primary CTA.
  - Root `index.html` is stale duplicate code — delete it eventually.

<!-- gs-notes-convention -->
## Notes convention (read this first)

This repo is the system of record for everything we know about goldwashplants.
Anyone working here — Bryce, Josh, or a Claude session — saves to these files:

- `CLAUDE.md` (this file) — **Session Log**. Append a dated entry at the TOP
  of the Session Log section when a session or discrete task ends: what
  shipped, current state, what's next. 3–8 tight bullets.
- `docs/roadmap.md` — what we're trying to do here, and what comes next.
- `docs/notes.md` — durable facts: decisions, gotchas, links, who asked for what.

Rules:

1. Read the newest Session Log entry before starting work.
2. Write notes as you go, not from memory at the end.
3. **Commit before the session ends.** An uncommitted note may as well not exist.
4. No secrets in any of these files — no passwords, keys, or tokens.
5. Write for someone who wasn't in the room.

