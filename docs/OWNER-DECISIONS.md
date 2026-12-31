# Owner decisions and assets still needed

Only items that are still open. Each one is handled conservatively in the code until the owner supplies it, so
nothing on the site guesses. For each: **what's needed**, **why it matters**, and **what it unlocks**.

Settled already (do not ask again):
- business name: Imagine Land Works, LLC;
- insured, not licensed: the site never says "licensed";
- the Lakeland address is mailing-only;
- Lake Wales is served;
- the three reviews are genuine;
- estimates are always free;
- all photos are the owner's own work;
- the logo is owned by the business;
- the home hero uses a real company photo (`owner-photo.png`), replacing the AI image (owner decision, 2026-12-07);
- the earlier earth brown, leaf green and grey palette and the forest footer are back, with green estimate buttons;
  the logo's orange is used in the logo and the header's estimate button (2026-12-24, replaces the 2026-12-07 orange action color);
- the count-up numbers and the How It Works tractor stay, but quicker; cards and gallery photos stay still on hover, and
  sections no longer fade in while scrolling (2026-12-30, replaces the 2026-12-24 card hover effects);
- a ZIP outside the listed areas is not called invalid: the visitor is asked to contact us to confirm (2026-12-30);
- Jobber stays the main way to ask for an estimate, with "text us" as the alternative (2026-12-07);
- Microsoft 365 is used for email;
- Jobber is owner-only with 2FA on;
- there is no marketing email;
- Cloudflare has only the proxy and Web Analytics on.

## 1. Google Business Profile and review link

Done in code: every Google link on the site (testimonial sources, "Read more reviews", structured-data `sameAs`)
now uses one URL, `googleBusiness.profileUrl` in `contact.ts`: `https://www.google.com/maps?cid=16273826370276141021`.
It is built from the profile ID that was already in the old review link (no new ID was looked up), and it was
checked to open the "Imagine Land Works, LLC" Maps listing with its reviews. It replaces a `share.google` short link
and a Google search URL whose query was misspelled ("landwork").

- **Needed:**
  - The profile's **"Ask for reviews"** link (Business Profile → "Read reviews" / "Get more reviews"; it looks like
    `https://g.page/r/…/review`). This is the only link that opens the "write a review" box directly.
  - Confirm the Maps link above is the right listing.
  - In the profile itself, confirm the business is set up as a service-area business: street address hidden, service
    areas listed, and hours matching the site (Mon–Fri 7–6, Sat 8–3, Sun closed).
- **Why:**
  - A "Leave us a review" button needs the official review link; guessing one would risk sending customers to the
    wrong place.
  - A profile that shows the mailing address as a storefront contradicts the site.
- **Unlocks:**
  - A "Leave us a review" link (add it to `googleBusiness` as `writeReviewUrl`).
  - Consistent name, address and phone (NAP) between Google and the site's structured data, which is now a
    service-area business with no street address and no rating markup.

## 2. Original service photographs

- **Needed:**
  - Real photos for land clearing, bush hogging and excavation. The other six services have them.
  - Before/after pairs taken from the same spot.
- **Why:** Services without photos now use a text-first layout, and empty galleries are hidden (a build test blocks
  "coming soon" tiles). Real work photos are the strongest trust signal for a contractor and help image search.
  The most useful first: land clearing (machine at work, before/after), then excavation. Landscape orientation, at least 1600 px wide.
- **Also wanted:** a wider, higher-resolution version of the hero photo (the current one is 1170 px wide, so the
  desktop hero shows it on the right two-thirds only), and a photo of the dump truck for its equipment card.
- **Unlocks:**
  - `galleryPhotos` and `beforeAfterPhotos` in `serviceSections.ts`. The photos go in
    `src/assets/images/services/<service>/` and are optimized automatically.
  - The `/gallery/` filters.
  - The before/after sliders.

## 3. Verified project case studies

- **Needed:** for two or three real jobs:
  - location, what the customer needed, site conditions, work done, equipment used, duration, results, photos;
  - the customer's permission to show it;
  - optionally, a testimonial with permission.
- **Why:** The case-study system is built and fully hidden while empty. See [ADDING-PROJECTS.md](./ADDING-PROJECTS.md).
- **Unlocks:**
  - Project pages under `/projects/<slug>/`.
  - "Project Case Studies" on `/gallery/` and on the matching service pages.

## 4. Pricing approvals

- **Needed:**
  - Re-confirm the land clearing ($4,500–$8,000/acre), forestry mulching ($1,500–$3,000/acre) and bush hogging
    ($200–$600/acre) rates and their minimum charges.
  - Approved rates, or a decision to stay quote-only, for lawn care, site preparation and tree work.
- **Why:** Only approved rates are ever shown as dollars (`estimator.ts`, `pricingStatus`). Everything else shows
  "Request a custom estimate".
- **Unlocks:** Dollar ranges in the calculator and on those service pages.
- **Unchanged until approved:**
  - Excavation, concrete removal and pond cleaning stay quote-only.
  - Vegetation, terrain and access multipliers are not applied.

## 5. Service limits

- **Needed:** nothing now. This item records the current limits:
  - The demolition page (`/services/demolition/`) covers **concrete and debris removal only**: slabs, driveways,
    patios, footings.
  - Building or structure demolition is not advertised. Don't add it back without the owner's and attorney's
    sign-off.
  - Excavation does not include underground utility work: we dig the trench, and a utility contractor installs the
    lines (owner confirmed 2026-12-24). Site copy must say so and never offer to run or connect utility lines.
- **Unlocks:** Changing either limit is an owner and attorney decision.

## 6. Jobber test submission and notifications

- **Needed:** the owner (or someone with Jobber access) runs the checklist in [JOBBER.md](./JOBBER.md):
  - submit one test request on the live `/book/`, on desktop and on a phone;
  - confirm it arrives in Jobber, the owner is notified, and whether the requester gets an acknowledgement;
  - delete the test afterwards.
- **Also check:** whether Jobber sends any automatic texts (visit reminders, quote follow-ups, review requests). These
  are under Settings → Client Communications / Automations.
- **Why:**
  - The form is a third-party embed, so the site can't see submissions.
  - Automated texts affect the Privacy Policy and Florida telemarketing rules.
- **Unlocks:** Confidence that inquiries arrive, and an accurate Privacy Policy section on communications.

## 7. City-specific knowledge

- **Needed:** for each city, the owner's own knowledge:
  - `travelNote`: drive time or distance from Lakeland;
  - `localIntro`: one or two paragraphs on local conditions, lot sizes and typical properties;
  - `typicalJobs`: three to five common jobs;
  - `featuredServices`: services to list first.
- **Cities:** Lakeland, Auburndale, Winter Haven, Bartow, Polk City, Mulberry, Plant City, Haines City, Lake Wales.
  Central Florida is a regional page.
- **Why:** City pages share most of their wording, so search engines may treat them as near-duplicates. These fields
  render only when set (`serviceArea.ts`), and generic filler would defeat the purpose.
- **Unlocks:** Genuinely local city pages. Each page already links its three nearest service areas.

## 8. Homepage metrics

- **Done:** "By the Numbers" now shows services offered, cities served and days open per week, counted from the site's
  own data (`metrics.ts`). The earlier results claims were removed.
- **Needed (optional):** a completed-project count from Jobber records.
- **Why:** Claims about results need records behind them before they run.
- **Unlocks:** Showing the project count again.

## 9. Analytics and conversion tracking

- **Needed:** a decision on whether to measure inquiries (for example calls and estimate-button clicks), and with
  which tool.
- **Why:**
  - Today only Cloudflare's cookieless page views exist.
  - Key buttons carry `data-cta` attributes, and `src/utils/track.ts` raises an `ilw:cta` event, but nothing is sent
    anywhere.
  - Any analytics tool (including Google Analytics) needs a Privacy Policy update, an attorney review and possibly a
    consent banner before it goes live.
- **Unlocks:** Forwarding `ilw:cta` events to the approved tool, in one place.

## 10. Resource articles

- **Needed:** a real detail or photo from the owner's jobs for the mulching, property preparation and site checklist
  drafts in `src/data/resourceDrafts.ts`, then approval to publish them; and the owner's and attorney's review of the
  licensing paragraph in the contractor-hiring article (its `[VERIFY: …]` note).
- **Why:** Drafts are never built, and a test blocks publishing any article that still contains `[VERIFY`.
- **Unlocks:** Four more articles for search and internal linking.

## 11. Maintenance plans (`/maintenance-plans/`)

- **Needed:** approved frequencies, minimum visit counts, seasonal scope and contract or billing terms for lawn
  maintenance; and whether acreage, bush-hogging or commercial maintenance plans are offered.
- **Why:** The page lists none of these until they are approved.
- **Unlocks:** A complete plans page.

## 12. Privacy wording for "Text this to us"

- **Done:** the owner approved this change to `src/pages/privacy.mdx` on 2026-12-07, and it is made: "…is not sent
  to us unless you choose to include it in the estimate form or send it to us yourself in a text message from your
  phone."
- **Still open:** the privacy policy as a whole is `pending-approval` in `src/data/legal.ts` until the attorney
  review is complete.

## 13. Claims to confirm from the brand refresh

The redesign added no new claims. These existing ones were noticed and left unchanged:

- **Equipment:** "The Iron We Run" and "Here's what shows up to your job site" imply the machines are owned. If any
  are rented, approve softer wording (for example "The equipment we run").
- **Coverage:** `/service-area/` says crews travel "into Hillsborough, Highlands, and Hardee counties", but no city
  pages exist there. Confirm, or approve narrowing the sentence.
- **Urgent work, follow-up time, updates:** the site no longer promises help "any time", a reply "within one business
  day", daily updates or end-of-day photos. Confirm any that are standard practice and they can come back.
- **Insurance:** the site says "insured", not "fully insured". Confirm which services the policy covers and whether
  workers' compensation applies before using stronger wording.
- **ZIP codes we "likely" serve:** any unlisted ZIP starting with 33 or 34 is told it is "likely in our service area",
  which includes Miami (33101) and Naples (34102). Say which areas should count, and `checkZip` in `src/utils/zip.ts`
  can be narrowed.
- **Stump work:** the site says it is included only when the written estimate lists it. Confirm whether it is normally
  part of a land clearing price.
- **Marketing messages:** the privacy policy says no marketing email is sent and none is planned without an update.
  Confirm in Jobber that no marketing emails or texts, or automatic follow-ups, are switched on.
- **About page:** optionally give the owner's name and a short story next to the hero photo.

## Optional product decisions

- Expose the estimate calculator as a WebMCP tool (currently only the built-in WebMCP tools exist).
- Keep or relax the AI-crawler blocks in `public/robots.txt`.

## Future projects

- **Mobile Readability and Typography Optimization** (separate project, agreed 2026-12-30). Phones use a 90% root font
  size, so body text is 14.4px and the smallest text 10.8px. Review: root size (possibly 90% to 100%), body and small
  text, spacing, reading outdoors, form fields, browser zoom, and 320px layouts. Raising the root size grows all
  spacing by about 11%, so every page needs checking at 320px.
- **Make the Firefox and WebKit browser tests mandatory** after ten clean CI runs in a row. Real failures there need
  fixing before that too.
