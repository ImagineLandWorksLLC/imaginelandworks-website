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
- the AI hero image is kept;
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
  - Real photos for land clearing, site preparation, bush hogging, excavation, forestry mulching, tree work and pond
    cleaning. Today only concrete removal and lawn care have photos.
  - Before/after pairs taken from the same spot.
- **Why:** The service pages show "Photo coming soon" placeholders. Real work photos are the strongest trust signal
  for a contractor and help image search.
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
  - Excavation does not include underground utility work.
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

- **Needed:**
  - Confirm "200+ Projects Completed" and "1+ Years in Business" from Jobber records (the business was founded in
    2026).
  - Say how "100% Client Satisfaction" was measured, or approve replacing it.
- **Why:** These are objective advertising claims and need records behind them.
- **Unlocks:** Keeping the claims, or replacing them in `metrics.ts`.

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

- **Needed:** fact-checking of the six draft articles in `src/data/resourceDrafts.ts`. Every `[VERIFY: …]` note must be
  resolved, especially on permits, Sunshine 811, tree rules and licensing lookups.
  - The contractor-hiring article's licensing paragraph also needs the owner's and attorney's review.
- **Why:** Drafts are never built, and a test blocks publishing any article that still contains `[VERIFY`.
- **Unlocks:** Six more articles for search and internal linking.

## 11. Maintenance plans (`/maintenance-plans/`)

- **Needed:** approved frequencies, minimum visit counts, seasonal scope and contract or billing terms for lawn
  maintenance; and whether acreage, bush-hogging or commercial maintenance plans are offered.
- **Why:** The page lists none of these until they are approved.
- **Unlocks:** A complete plans page.

## Optional product decisions

- Expose the estimate calculator as a WebMCP tool (currently only the built-in WebMCP tools exist).
- Keep or relax the AI-crawler blocks in `public/robots.txt`.
