# Content strategy, SEO and Resource Center plan

Prepared 2026-12-28. **Plan only: nothing here has been implemented or deployed.**

## How to read this

- **Priorities:** P0 critical existing issue · P1 high value · P2 strategic · P3 future.
- **Owner / Dev** say who is blocked on whom. Dev times are rough estimates of Claude Code working time and exclude
  human review.
- **Basis of the audit:** the repository at `a36bdc3`, a local production build (39 pages, 191 tests and lint passing),
  axe-core on 16 pages at 360 and 1280 px, Lighthouse on 5 pages, and a keyboard pass on 5 pages.
- **Live checks (2026-12-28):** seven live pages have the same main text as the local build; headers, redirects for
  missing trailing slashes, 404 status, `robots.txt` and the sitemap were checked; axe found no violations on three live
  pages at 360 px. The reference blog was read directly, though its Wix scripts and images were blocked, so its look and
  behaviour were not judged.
- **Not verified:** the `http` redirect, field Core Web Vitals, index coverage, search traffic, and the Jobber
  form and map (their hosts were blocked).
- **No search volumes** appear here. None are available; none are invented.

> **Status 2026-12-29:** the four P0 items were merged and are live (pull request #14).
> The permit article and tree FAQ wording need the owner's approval, and Polk County's current code still needs checking.
> The findings below describe the site before these fixes.
> Since then: the browser accessibility tests, page-weight budgets, skill correction and the move of articles to
> Markdown (`src/content/resources/`) are done on the branch. Sections below describe the site as audited.

## Summary

The site is technically healthy. Its limits are **content depth, real job evidence and a few accuracy problems**, not
missing features. Do not build search, pagination, new categories or location pages now.

The five things that matter most:

1. Fix keyboard focus being hidden behind the mobile action bar (P0).
2. Re-check the published permit copy (P0).
3. Fix the case-study page title before the first case study is added (P0).
4. Publish the four drafts already written, and two or three real case studies (P1, owner-blocked).
5. Make city pages genuinely local, or stop expecting them to rank (P1, owner-blocked).

---

## 1. Current implementation audit

### What already works (do not rebuild)

| Area | State |
|---|---|
| Resource section | Index and article pages, 4 categories, breadcrumbs, published/updated dates, related articles, related services, FAQs, drafts excluded from build and sitemap |
| Case studies | Data model, validation, `/projects/<slug>/`, cards on gallery and service pages. Empty, so hidden |
| Internal links | Service pages already show "Helpful Guides", related projects and related services |
| Metadata | Unique titles and descriptions within limits, canonicals, one `h1` per page, no skipped heading levels, OG/Twitter |
| Structured data | LocalBusiness (service-area, no street address), Service, Article, BreadcrumbList, FAQPage, VideoObject |
| Crawl | Sitemap with noindex pages filtered, `robots.txt`, IndexNow plugin, no duplicate titles, no broken internal links |
| Guardrails | Build tests for titles, address, "licensed", third-party origins, unverified drafts |

### Measurements (local build, not field data)

| Page | Lighthouse perf / a11y / SEO | LCP | Transfer |
|---|---|---|---|
| Home | 100 / 100 / 100 | 1.8 s | 173 KiB |
| Land clearing service | 100 / 100 / 100 | 0.9 s | 81 KiB |
| Cost article | 100 / 100 / 100 | 0.9 s | 71 KiB |
| Gallery | 90 / 100 / 100 | 3.7 s | 1,251 KiB |
| Book | 100 / 100 / 100 | 0.9 s | 143 KiB |

CLS ≤ 0.004 on all five. Third-party hosts (Jobber, map tiles) were blocked, so `/book/` and map pages will be heavier
live.

### Problems found

| P | Finding | Evidence | Fix | Dev |
|---|---|---|---|---|
| P0 | **Keyboard focus is fully hidden behind the mobile action bar** (WCAG 2.2 AA 2.4.11). axe does not catch this | At 360 px, tabbing leaves links such as footer and city links entirely under the fixed bottom bar | Add `scroll-padding-bottom` below `lg` for the bar height; add a keyboard regression test | 10 min |
| P0 | **First published case study will probably fail the build.** Title is `title \| service in City, FL \| Imagine Land Works`, far over the 60-character test; description is cut at 160 with no 120 minimum | `src/pages/projects/[slug].astro`, `tests/build.test.ts` | Short title rule, optional `seoTitle`/`seoDescription`, validate lengths in `validateProject` | 15 min |
| P0 | **Permit article needs a fact review.** It has no source comments, unlike the newer articles. It does not mention Fla. Stat. 163.045 (residential tree removal with arborist documentation), gopher tortoises or 811. It cites a "right-to-farm framework" for clearing exemptions, which I believe is the wrong or incomplete legal basis (unverified) | `land-clearing-permits-florida` in `resources.ts` | Rewrite against official sources at the same URL; set `updatedDate`; owner approves | 30 min + owner |
| P0 | **Tree-permit FAQ may overstate county rules** ("Lakeland and Polk County have tree removal ordinances that may require a permit"). Secondary sources conflict on unincorporated Polk | `serviceSections.ts`, tree work FAQ | Confirm with Polk Land Development (863-534-6084, from a search of polkfl.gov) and correct | 5 min + owner |
| P1 | **City pages are near-duplicates:** 72–78% five-word-phrase overlap between any two; only 11–15% of each page's phrases are unique | Built `/service-area/*` | Owner fills `localIntro`, `typicalJobs`, `travelNote`, `featuredServices` | Owner |
| P1 | **Articles cannot contain links, lists, tables or images.** The body type is headings plus plain strings | `ResourceSection` in `resources.ts` | Move to Markdown content collections (section 4) | 1 h |
| P1 | **The `local-seo-astro` skill gives wrong instructions:** it says to add `AggregateRating` from site reviews, which `schema.ts` and `CLAUDE.md` forbid, and says Astro 6 | `.claude/skills/local-seo-astro/SKILL.md` | Correct it | 5 min |
| P2 | Cost article calls approved rates "sample pricing" while owner decision 4 asks to re-confirm them | article and `OWNER-DECISIONS.md` §4 | Re-confirm rates, then fix wording | 5 min + owner |
| P2 | Gallery LCP 3.7 s | Lighthouse | Find the LCP element; load fewer tiles eagerly or size the first one better | 20 min |
| P3 | Build output is 80 MB, including original JPGs up to 5 MB that no HTML references | `dist/_astro` | Deploy size only; downscale sources when convenient | 15 min |

---

## 2. Content gap analysis

| Have | Gap |
|---|---|
| Cost (Florida), permits, home-build mistakes, excavation pricing, bush-hog frequency | Mulching vs. clearing, preparation and site checklist, contractor questions (**all written, waiting as drafts in `src/content/resources/`**) |
| Nine service pages | Original photos for land clearing, bush hogging, excavation |
| Three genuine reviews | No case studies, so no local proof of work |
| Permit overview | No sourced Polk County detail; city vs. county not separated |
| None | Seasonal content (hurricane, storm debris, rainy and dry season) |
| None | "What happens to debris" (only FAQ-length answers) |

**The biggest gap is owner knowledge, not page count.** Generic articles that any contractor could publish are unlikely
to help. Each new article should contain at least one real detail or photo from a job.

### The reference blog

Lakeland Generator Service runs a Wix blog. Its sitemap lists 86 posts and 12 category URLs; the blog shows search,
dates and reading times. The listed posts read in 1–3 minutes, and four sampled posts had roughly 150–320 words, no
subheadings and only one or two links each.

- **Worth copying:** short job stories tied to a town, storm-season timing, and steady publishing over more than a year.
- **Avoid:** thin posts, overlapping or odd categories (two "generator installation" URLs, a "holiday hours" category),
  holiday greetings mixed into the library, and image alternative text left empty.
- **Conclusion:** its strength is frequency and real jobs, not depth or structure. Imagine Land Works' articles are
  already longer and better linked.

---

## 3. Recommended information architecture

No URL changes. No new top-level section.

```
/services/<service>/      money pages (unchanged)
/resources/               library index
/resources/<slug>/        articles, including seasonal and permit guides
/projects/<slug>/         case studies (exists; listed on /gallery/)
/service-area/<city>/     existing cities only
/#estimate, /plan-your-project/, /book/   conversion (unchanged)
```

### Categories

Keep the four existing categories. Use service tags (`relatedServiceSlugs`) for the service dimension, so the two do
not duplicate each other.

| Proposed category | Where it goes |
|---|---|
| Land Clearing, Excavation, Forestry Mulching | Service tags, not categories |
| Site Preparation, Florida Property Ownership | `building-tips` |
| Property Maintenance, Seasonal Preparation | `maintenance` |
| Pricing and Cost Guides | `pricing-planning` |
| Permits and Regulations | `regulations-permitting` |
| Project Case Studies | `/projects/`, not an article category |

**No category URLs** until a category holds at least 6 substantial articles.

### Features: now or later

| Feature | Verdict | Trigger |
|---|---|---|
| Breadcrumbs, summaries, dates, related articles | Already done | — |
| Grouping or headings by category on the index | P2 | 9+ articles |
| Reading time | P3 | Cheap; little value for 2–4 minute reads |
| Category filter (plain links or small script, works without JS) | P2 | 12+ articles |
| Featured resource | P3 | 12+ articles |
| Client-side search | P3 | 25–30+ articles |
| Pagination | P3 | 24+ articles |

If search is ever justified, start with a small script over titles and summaries. A full-text tool such as Pagefind
adds a dependency and WebAssembly, which the current Content-Security-Policy would block without a change.

Mobile: the current single-column card list is adequate. Re-test at 360 px when filtering is added.

---

## 4. Content and component architecture

### Recommendation: Astro content collections with Markdown

- One file per article in `src/content/resources/<slug>.md`; the file name keeps today's slug.
- A Zod schema replaces the hand-written interface: existing fields, plus `sources[]` (title, URL, date checked),
  `reviewBy`, and optional `image` / `imageAlt`.
- `draft: true` behaviour stays.
- Services, cities and other site data **stay in TypeScript**. They are structured data, not prose.
- No CMS, database or subscription.

Migration must also update, or it will silently break:

- `scripts/sitemap-lastmod.mjs` (reads dates out of `resources.ts` by text matching);
- `src/utils/resources.ts` and its tests, including the `[VERIFY` publishing block;
- the service page "Helpful Guides" lookup;
- `docs/ADDING-ARTICLES.md` and `CLAUDE.md`.

**Acceptance:** same five URLs, same titles and descriptions, same structured data, same visible text, drafts absent
from `dist/`.

### Components

Reuse `RelatedArticles`, `RelatedServices`, `Breadcrumb`, `ProjectCard`, `FAQSection`, `FreeEstimateCTA`. The only new
piece worth adding is a small "Sources and last reviewed" block on articles.

Related content stays rule-based (category plus shared services). No scoring engine or embeddings.

### Review workflow

Draft → sources recorded → owner approves in a pull request → publish. `reviewBy` should produce a **warning or
reminder, not a failing build**: a date passing must never block an urgent deploy.

---

## 5. SEO improvement strategy

| P | Action |
|---|---|
| P0 | Accuracy fixes in section 1 |
| P1 | Differentiate city pages with owner facts. **Add no new location pages.** |
| P1 | Publish the drafts and case studies |
| P1 | Confirm Google Search Console and Bing Webmaster Tools are verified and the sitemap is submitted (read-only measurement; needs no site change if DNS-verified) |
| P1 | Link articles to their service page, calculator or planner inside the text |
| P2 | Article images: real photo per article as share image and `Article.image`; add `url` to the Article `author` |
| P2 | Include `/projects/` pages in the sitemap date script |
| P2 | Cloudflare email address obfuscation is on: it rewrites the address and adds a script. `OWNER-DECISIONS.md` says only the proxy and Web Analytics are on. Turn it off, or record it (owner, Cloudflare dashboard) |
| P3 | A few in-text links to `/about/` and `/maintenance-plans/`, which have almost none |

**Structured data:**

- Keep BreadcrumbList, Article, Service, LocalBusiness, VideoObject.
- Google stopped showing FAQ rich results in 2026 (per search results; confirm on Google's changelog). Keep the existing
  FAQ markup, but **write FAQs for readers only** and expect no extra search display.
- Do not add review or rating markup, `HowTo`, or street address and coordinates.

**Other checks from the brief:** Open Graph, canonicals, robots, headings and duplicate titles are sound. Core Web
Vitals are good in the lab; use Search Console's field report for the real picture. The `robots.txt` blocks on AI
training crawlers are an open owner decision.

### Permitting guides

Feasible, at small scale, if someone owns the upkeep.

- **First:** upgrade the existing permit article (same URL) into the Polk County guide. Do not publish a competing page.
- Separate unincorporated Polk from city rules (Lakeland has its own tree removal permit).
- Cover, each from an official source: county clearing and fill rules (Land Development Code s. 227), city tree rules,
  wetlands (SWFWMD / FDEP), gopher tortoises (FWC), 811 (Sunshine 811), burning (Florida Forest Service),
  Fla. Stat. 163.045.
- Show "last reviewed", link every source, say it is general information and not legal advice.
- Review every 6 months and after July 1, when many state laws take effect.
- **No per-city permit pages.** Add a Hillsborough section (Plant City) only if real jobs or questions call for it.
- Read the current county and city code text before publishing. Earlier article checks could not.

### Case studies

The system exists; only verified content is missing.

- Start with 2–3 jobs: location at city level, need, conditions, work, equipment, duration, result, photos, written
  permission.
- Add one optional field, `propertySize`. Everything else in the brief is already supported.
- Before and after photos must be the same spot. No addresses, house numbers, plates or faces; strip photo GPS data from
  anything placed in `public/`.
- No search or filters until about 10 projects.

---

## 6. Accessibility assessment (WCAG 2.2 AA)

| Check | Result |
|---|---|
| axe-core, 16 pages, 360 and 1280 px | No violations |
| Focus not obscured (2.4.11) | **Fails below `lg`** (section 1, P0) |
| Target size (2.5.8) | No axe failures. Several footer, breadcrumb and city links are 17–23 px tall, apparently passing on spacing or inline exceptions |
| Skip link, landmarks, breadcrumbs, reduced motion | Present |
| Silent videos | Visible description serves as the text alternative |
| Gallery lightbox | Native `<dialog>` with labelled controls |
| Not tested | Screen readers, real phones, 200–400% zoom, Jobber form (third party), map keyboard use |

Requirements for new features: filters and search must work by keyboard, announce result counts politely, keep focus
in place, have a no-JavaScript fallback, and meet contrast tokens already tested in `tests/contrast.test.ts`.

### Testing tools and performance budgets

| P | Addition |
|---|---|
| P1 | `@playwright/test` and `@axe-core/playwright` as **dev-only** dependencies: axe on key templates plus the keyboard test, in CI |
| P1 | A budget test in Vitest over `dist/` (no new dependency): HTML, CSS, JS and image weight per template |
| P3 | Lighthouse CI. Scores vary between runners; the byte budget catches most regressions without flakiness |

Proposed budgets (lab, mobile): performance ≥ 95 (gallery ≥ 90), accessibility 100, LCP ≤ 2.5 s, CLS ≤ 0.05,
text pages ≤ 200 KiB transferred, gallery ≤ 1.3 MiB, no new render-blocking third party.

---

## 7. Twelve-month editorial calendar (2027)

One item a month. About half are work already written or updates, which is what makes it sustainable. Publish
storm and season pieces **before** the season: Florida's hurricane season runs June 1 to November 30, and the wet
season is roughly June to September.

Intent: I = informational, C = commercial (close to hiring). Value, local relevance and effort: H / M / L.

| Month | Item | Type | Intent | Local | Value to business / reader | Overlap risk | Links to | Effort |
|---|---|---|---|---|---|---|---|---|
| Jan | Permit guide for Polk County (upgrade existing) | Update | I | H | M / H | None if same URL | clearing, site prep, tree work | H |
| Feb | Forestry mulching vs. land clearing | Draft | C | M | H / H | Low | mulching, clearing, calculator | L |
| Mar | How to prepare your property for clearing | Draft | C | H | H / H | Medium with site checklist: keep to the pre-crew walk-through | clearing, planner | L |
| Apr | Getting acreage and trees ready before hurricane season | New | I, C | H | H / H | Low | tree work, bush hogging, book | M |
| May | Rainy-season drainage on rural lots | New | I | H | M / H | Low. Stay within "rough drainage and swales" | site prep, excavation, pond cleaning | M |
| Jun | After a storm: debris and fallen trees, what to do first | New | C | H | H / H | Medium with April: April is before, this is after | tree work, call | M |
| Jul | What happens to debris after land clearing? | New | I | M | M / H | Medium: expand, do not copy the FAQ answers | clearing, mulching, demolition | M |
| Aug | Site preparation checklist for new construction | Draft | C | M | H / H | High with "5 mistakes": cross-link, no repeats | site prep, excavation, planner | L |
| Sep | When is the best time to clear land in Florida? | New | I, C | H | H / M | Low | clearing, mulching, book | M |
| Oct | What to ask before hiring a land clearing contractor | Draft | C | L | M / H | Low. Needs attorney OK on licensing paragraph | clearing, book | L |
| Nov | Maintaining vacant acreage in Central Florida | New | I, C | H | M / M | High with bush-hog article: cover rules, access, fences and absentee owners only | bush hogging, maintenance plans | M |
| Dec | Refresh cost and excavation pricing guides for Lakeland | Update | C | H | H / H | — | calculator, services | M |

Brief's sample topics not listed as new pages:

- **"How much does land clearing cost in Lakeland?"** The Florida cost article covers this. Localise it in December;
  a second page would compete with it.
- **"What affects excavation pricing?"** Already published.
- **"Prepare land for new construction"** is the August checklist.

Dry-season clearing is covered in September and overgrown-property maintenance in November. If the owner cannot supply
real detail for a month, **skip that month**.

---

## 8. Internal linking strategy

| From | To | Rule |
|---|---|---|
| Article | Its main service | One link in the text, descriptive wording |
| Article on land clearing, mulching, bush hogging | `/#estimate` | Only approved-rate services |
| Other articles | `/plan-your-project/` | Where the reader is unsure what they need |
| Service page | Guides, projects, related services | Already automatic; cap guides at 3 |
| Case study | Its services, `/book/` | Already built |
| Case study | Its city page | Only for a city that has a page |
| City page | Projects from that city | Only real ones. This also differentiates the page |
| FAQ answers | Matching article | P2; needs FAQ answers to allow links |

Keep one primary button per block. Do not add link blocks to the hero, calculator or `/book/`. Do not add the same
article list to every city page: it would increase duplication.

---

## 9. Phases and dependencies

| Phase | Work | Depends on | Dev time | Human time (rough) |
|---|---|---|---|---|
| 0 (now) | Focus fix, case-study title fix, permit copy and FAQ corrections, skill correction | Owner approves legal wording | 1–1.5 h | 1–2 h |
| 1 (Jan–Feb) | Playwright/axe and budget tests, content collections, in-text links, Search Console baseline | Phase 0 | 2–3 h | 1 h |
| 2 (Jan–Apr) | Publish drafts, 2–3 case studies, city facts | **Owner photos, facts, permissions** | 2 h | 6–10 h |
| 3 (Apr–Dec) | Seasonal articles, article images, six-month permit review | Phase 1; owner detail | about 30 min per article | 1–2 h per month |
| 4 (on trigger) | Category grouping, filter, search, pagination | Article counts in section 3 | 0.5–2 h each | — |

Phases 2 and 1 can run in parallel: drafts can publish in today's format and migrate later.

### Fit with the existing plan

No single development master plan was found in the repository, Notion or a SharePoint search. The working plan is
`docs/content-backlog.md` plus `docs/OWNER-DECISIONS.md`, so this document extends them instead of repeating them:

| Existing item | Covered here as |
|---|---|
| Backlog #1, #2, #5, #6 | Calendar Feb, Mar, Aug, Oct |
| Backlog #3, #4 (published) | Dec refresh; Nov overlap rule |
| Owner decisions 2 (photos), 3 (case studies), 7 (city knowledge) | Phase 2 |
| Owner decision 4 (pricing) | Cost wording fix |
| Owner decision 9 (analytics) | KPIs below |
| Owner decision 10 (articles) | Phase 2 |

---

## 10. Effort summary

| Priority | Scope | Dev time | Mainly blocked by |
|---|---|---|---|
| P0 | 4 fixes | 1 h | Owner approval of wording |
| P1 | Tests, content collections, drafts, case studies, city pages | 4–5 h | Owner facts and photos |
| P2 | Images, gallery speed, filtering, seasonal articles | 5–7 h across the year | Owner detail |
| P3 | Search, pagination, Lighthouse CI | 2–3 h | Library size |

---

## 11. Risks and regressions

| Risk | Mitigation |
|---|---|
| Migration changes URLs, dates or metadata | Compare built HTML and sitemap before and after |
| Sitemap dates silently disappear after migration | Test that every article has `lastmod` |
| Permit content goes stale or reads as legal advice | Sources, review date, disclaimer, named owner |
| Seasonal copy promises emergency response or services not offered | Keep to `OWNER-DECISIONS.md` limits; no "24/7", no utility work, no building demolition |
| Customer privacy in case studies | Written permission, city-level location, photo check |
| Thin or generic articles dilute the site | Real-detail rule; skip months |
| New scripts or dependencies slow pages or breach the CSP | Budget test; dev-only test dependencies |
| Publishing stalls after three months | Drafts first, updates count, one item a month |
| This repository is public, so this plan is too | Move it elsewhere if that is unwanted |

---

## 12. Testing and acceptance criteria

Every change: `npm run lint`, `npm run build`, `npm test`, plus a preview check at 360 and 1280 px.

| Work | Done when |
|---|---|
| Focus fix | No focused element is hidden behind a fixed bar in the automated keyboard test |
| Case-study title | A sample published project passes the build tests (sample not committed as public) |
| Permit and FAQ copy | Every legal claim has an official source and date; owner approved |
| Content collections | Identical URLs, metadata, structured data and text; drafts not in `dist/` |
| Each article | Unique title ≤ 60, description 120–160, one `h1`, service link, sources where claims are made, no `[VERIFY` |
| City pages | Each has unique local facts; phrase overlap between pages clearly lower than 72–78% |
| Filtering or search (later) | Keyboard and screen-reader usable, works without JS, within budgets |
| Always | Jobber form loads, calculator works, no street address, no "licensed" |

---

## 13. Expected benefits and KPIs

Likely benefits: visitors get accurate answers before calling; real job evidence builds trust; better-qualified estimate
requests; fewer repeat questions. **No ranking or lead numbers can be promised.** New content often takes months to show
any search effect.

Record a baseline in month 1, then review quarterly. Set targets only after 90 days.

| KPI | Source |
|---|---|
| Estimate requests per month, and how they heard of the business | Jobber (owner asks or records) |
| Calls that mention the website | Owner log |
| Search impressions and clicks for `/resources/`, `/services/`, `/service-area/` | Search Console |
| Non-brand queries with impressions | Search Console |
| Pages indexed vs. submitted (watch city pages) | Search Console |
| Page views per article | Cloudflare Web Analytics |
| Field Core Web Vitals | Search Console |

Tracking estimate and call clicks needs owner decision 9 and a Privacy Policy update. Do not add it for this plan.

---

## 14. Challenge: defer or reject

**Reject**

- More city, county or neighbourhood pages, and service-by-city combinations (doorway risk; current pages are already
  too alike).
- Ten content categories.
- A headless CMS, database, paid SEO tool or newsletter.
- AI-written articles published without real job detail and review.
- Review or rating markup; more FAQ markup for search display.
- Copying the reference site's design.

**Defer**

- Search, pagination, featured resources, filters, Lighthouse CI.
- Automated related-content scoring beyond the current rule.
- Case-study search and filters.

**Challenges to the brief itself**

- **A Resource Center is not the top growth lever for a local contractor.** Real photos, case studies, distinct city
  facts and a steady flow of genuine reviews likely matter more. This plan does not change Google Business Profile, but
  the pending "Ask for reviews" link (owner decision 1) is cheap and worth finishing.
- **"Monthly" is a ceiling, not a quota.** Four good job stories beat twelve generic posts.
- **Permit guides carry ongoing liability.** If nobody will review them twice a year, publish a short page of official
  links instead.
- **Contextual components already exist.** Better links inside text are worth more than another block.

---

## Decisions needed from the owner

1. Approve the permit and tree-FAQ corrections once sourced.
2. Which 2–3 jobs can become case studies, with customer permission?
3. Local facts for each city (owner decision 7).
4. A job detail or photo for each of the waiting drafts.
5. Who reviews permit content every six months?
6. Is Search Console set up, and who has access?

## Live results and what remains

| Check | Result |
|---|---|
| Main text of 7 pages vs. local build | Identical (email address aside) |
| `/services` without a slash | 301 to `/services/` |
| Unknown URL | 404 |
| `www` address | 301 to the same path without `www` |
| CSP and HSTS headers | Present |
| `robots.txt` | Same as the repository; no Cloudflare additions seen |
| Sitemap | Every listed URL has a `lastmod` |
| Cloudflare | Web Analytics beacon and email obfuscation script are injected |

Still open: the `http` redirect, Jobber form and map behaviour, and Search Console data.

## Sources consulted

- [Lakeland Generator blog](https://www.lakelandgenerator.com/blog) (read 2026-12-28)
- [Google FAQ structured data page](https://developers.google.com/search/docs/appearance/structured-data/faqpage) (search result only)
- [Polk County Building Division](https://www.polkfl.gov/services/building/) (search result only)
- [Polk County draft ordinance citing LDC s. 227](https://polkcountyfl.legistar.com/View.ashx?GUID=ACDB13F3-3981-49AC-9F14-1B21E32502DC&ID=14822107&M=F) (adoption not confirmed)
- [Lakeland tree permit page](https://www.lakelandgov.net/trees) (search result only)
- [Fla. Stat. 163.045](https://www.flsenate.gov/Laws/Statutes/2024/163.045) (search result only)
