# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server at localhost:3030 (server.port in astro.config.mjs; uses polling for WSL2)
npm run build     # Build production site to ./dist/
npm run preview   # Preview the production build locally
npm run lint      # ESLint (src/ and e2e/); `npm run lint:fix` to autofix
npm run format    # Prettier (src/); `npm run format:check` to verify only
npm test          # Vitest: unit tests + build-output and page-weight checks (run `npm run build` first for the latter)
npm run test:e2e  # Playwright browser + axe tests against dist/ (run `npm run build` first)
npx playwright test jobber --project=chromium   # One browser spec (projects: chromium, phone, firefox, webkit)
npx vitest run tests/estimate.test.ts   # Run a single test file (add `-t "name"` for one test)
```

Build-output tests in `tests/build.test.ts` and `tests/compliance.test.ts` read `dist/`. They are skipped when it does not exist and otherwise check whatever build is there, so rebuild after any change to `src/` before trusting them. CI (`.github/workflows/ci.yml`) runs lint, build then test, and the browser tests on pull requests and pushes to `main`; a push to `main` deploys to production. Requires Node >=22.23.4 (also pinned in `netlify.toml`).

Most of `src/` is not Prettier-formatted and four files fail to parse, so `npm run format` makes a large unrelated diff: format only the files you touch (`npx prettier --write <file>`), and expect `format:check` to fail. CI does not run it.

## Architecture

This is an **Astro 7** static site for Imagine Land Works (a Lakeland, FL land clearing and excavation business), deployed on Netlify. Pages are a mix of `.mdx` and `.astro`; UI is built with Astro components. `trailingSlash: 'always'` is set, so internal links and canonical URLs must end in `/`.

### Layout hierarchy

```
BaseLayout.astro       ← <html> shell, loads global CSS, SEO component
  DefaultLayout.astro  ← NavBar + <main> slot + NavFooter (used by most pages)
  BookingLayout.astro  ← NavBar + <main> slot + NavFooter, Jobber preconnects, no mobile action bar (/book)
  LegalLayout.astro    ← NavBar + sticky TOC sidebar + back-to-top + NavFooter (privacy, terms)
```

Pages declare their layout in MDX frontmatter:
```mdx
---
title: "Page Title"
description: "..."
layout: "@layouts/DefaultLayout.astro"
---
```

### Layout pitfalls

- **Sticky header:** `<header>` is `sticky top-0 z-50`. `body` must keep `min-height: 100%`, not `height`, or the header releases after one screen. Anything with its own high z-indexes (Leaflet uses 400-1000) needs `isolate` on its container, or it covers the header.
- **`--header-h`** is published by `src/utils/siteNav.ts` from `.nav-bar` only. Measuring the whole `<header>` feeds the open mobile menu's height back into its own limit and makes it bounce.
- **Header row sizes** use container queries (`@max-[24.3rem]/nav:`), not screen widths, which include a scrollbar that takes up space. `e2e/scrollbars.spec.ts` checks 280-480px with real scrollbars; Playwright hides them by default.
- **`compressHTML: true`** in `astro.config.mjs` is deliberate: Astro 7's default drops the space around inline links and bold text on their own source line.
- `tests/interactions.test.ts` guards the header and map rules by matching source text, so an equivalent refactor may need the test updated.

### Styling

- **Tailwind CSS v4** loaded via `@tailwindcss/vite` plugin (not PostCSS).
- **DaisyUI v5** loaded via `@plugin "daisyui"` in `src/assets/css/app.css`.
- Custom DaisyUI theme `imagine-landworks` is defined in `app.css` — always use its semantic tokens (`--color-primary`, `--color-secondary`, `--color-accent`, etc.) rather than hardcoded colors. Extra tokens (`accent-text`, `accent-strong`, `accent-on-dark`, `secondary-on-dark`, `font-heading`, `font-body`) live in the `@theme` block; there is no `tailwind.config.ts` (Tailwind v4 would ignore it).
- Palette roles: **primary** forest green (headings, dark bands, footer), **secondary** leaf green (links, small non-estimate buttons such as Check ZIP; as text only on base-100/200), **accent** earth brown for rules, icons and small highlights, **accent-text** for brown text on light backgrounds (plain `text-accent` fails contrast there), **accent-strong** for the brown estimate band with white text, **accent-on-dark** for stars and icons on forest. The logo's orange (`btn-brand`, near-black text) is for main estimate buttons and the header's current-page rule only; a build test enforces it. `tests/contrast.test.ts` checks every pairing; run it after changing a color.
- CTA hierarchy: one solid green "Get a Free Estimate" (`/book/`) per block (`btn-brand`; on the brown band it gets a near-black edge), then outline Call / Text us, then text links. The closing band is `FreeEstimateCTA.astro`. Section headings use `SectionHeader.astro` (left-aligned h2, optional intro) and sections use `section-y` for vertical space (two in a row on the same background share one gap, set in `app.css`). Content starts at the container's left edge (`container mx-auto px-6`), not in a centered narrow column. The small `.eyebrow` label is only for facts the heading lacks (county, article category).
- **Page copy** is plain: no slogans, no em dashes, no claims without a record. One orange button per section.
- **Photos:** `HeroPhoto.astro` sits behind the home and service heroes. Alt text says what is in the picture; a photo standing in for another service needs a visible caption (`leadPhoto.caption` in `services.ts`, `hero.caption` in `serviceSections.ts`).
- The footer is forest green, so pages must not end in a `bg-primary` band; use the brown estimate band.
- Interactive touches are part of the brand: the How It Works tractor (on `/about/`), the gallery lightbox and the 404 grass. Keep them. Cards stay still on hover (only the arrow, line, border and shadow change), and there are no scroll or entrance fades (owner decision, 2026-12-30).
- **Motion:** durations are tokens in `:root` of `app.css` (`--motion-press`, `-hover`, `-panel`, `-dialog`, `-travel`), used as `duration-(--motion-hover)`. Name the properties (no `transition-all`). Put movement behind `motion-safe:`: Tailwind 4 uses separate `translate` and `scale` properties, so `motion-reduce:transform-none` does nothing. Reduced motion turned on mid-visit must take effect at once (`e2e/motion.spec.ts`).
- **Tap targets:** add `tap` (44px tall) or `tap-square` (44px both ways) to main buttons, fields and icon buttons. They apply below `lg` and on touch screens. Fields get 16px text on touch screens so iPhones don't zoom in.
- Fonts are self-hosted in `public/fonts/`: **Oswald 700** (headings, `font-heading`), **Poppins 400** (body, `font-body`) and **Poppins 600** (buttons, bold text). The root font is 100% everywhere; supporting text is at least 14px (`text-xs`).

### Path aliases (tsconfig.json)

| Alias | Resolves to |
|---|---|
| `@components/*` | `src/components/*` |
| `@assets/*` | `src/assets/*` |
| `@layouts/*` | `src/layouts/*` |
| `@data/*` | `src/data/*` |
| `@utils/*` | `src/utils/*` |

Aliases are also repeated in `vitest.config.ts` (and `@data`/`@utils` in the `vite.resolve.alias` block of `astro.config.mjs`); add a new alias in all of them.

### SEO

Every page's metadata flows through `SEO.astro`, which handles `<title>`, meta description, canonical URL, robots, Open Graph, and Twitter Card. The `PageFrontmatter` interface exported from `SEO.astro` is the shared type used across all layouts and pages.

### Icons

FontAwesome icons (`@fortawesome/free-solid-svg-icons`) are used without a React/SVG component library. `src/utils/icons.ts` maps string keys (used by data files, e.g. `icon: "gears"`) to icon definitions and exports `iconSvg(key, className)`, rendered with `<Fragment set:html={iconSvg(...)} />`. To use a new icon, import it in `icons.ts` and add a key.

### External integrations

- **Jobber** — booking/work-request form embedded via `JobberForm.astro`, with its loading states in `src/utils/jobberForm.ts`. A loaded iframe does not mean a working form; read `docs/JOBBER.md` before changing this. The form is injected by a third-party script from `d3ey4dbjkt2f6s.cloudfront.net` using a `clienthub_id`. Used only on `/book/`; other pages link there.
- **Map** — `ServiceAreaMap.astro` calls `initServiceMap()` (`src/utils/serviceMap.ts`): Leaflet with an OpenFreeMap vector basemap (MapLibre GL via `@maplibre/maplibre-gl-leaflet`, no API key). Leaflet and MapLibre are bundled npm dependencies, dynamically imported when the map nears the viewport (no third-party CDN). Without WebGL the pins show on a plain background (free raster tiles need a key). The CSP in `netlify.toml` allows `tiles.openfreemap.org` and `worker-src 'self' blob:`.
- **Sitemap** — generated automatically by `@astrojs/sitemap` at build time (404, 500, privacy and terms filtered out; a new `noindex` page must be added to that filter); `site` is set to `https://imaginelandworks.com` in `astro.config.mjs`.
- **IndexNow** — local Netlify build plugin `netlify/plugins/indexnow/` submits the URLs from the built sitemap after deploy.
- **astro-webmcp** — Astro integration registered in `astro.config.mjs`.
- **Cloudflare** — proxies the production site and injects Web Analytics at the edge, so that script is not in this repo or in `dist/`; it is still declared in `legal.ts`, the privacy policy and the CSP.
- **CSP** — `netlify.toml` sets a strict Content-Security-Policy; any new third-party script, image, font, or fetch origin must be added there or it will be blocked in production.

### Data layer

All site content is driven by TypeScript data files in `src/data/`:

| File | Controls |
|---|---|
| `services.ts` | Services in order of importance, used by the home, `/services/` and city pages; the three `featured` ones have a `leadPhoto` |
| `serviceSections.ts` | Full content for each service page, including its `hero` photo; exported in `services.ts` order. `photoAlt()` gives a photo's description |
| `serviceArea.ts` | City list, lat/lng, map markers, city page generation |
| `contact.ts` | Phone, email, address, social URLs used site-wide; `googleBusiness.profileUrl` is the only Google link (reviews, CTAs, `sameAs`; a build test enforces it) |
| `legal.ts` | `legalContact` for the privacy & terms pages (derived from `contact.ts`), document status; also the third-party provider registry (`tests/compliance.test.ts` fails on any third-party origin not listed there) |
| `serviceZips.ts` | ZIP → city-page map for the ZIP checker (`src/utils/zip.ts`; 33x/34x fall back to "likely") |
| `gallery.ts`, `equipment.ts` | Gallery photos/before-afters and equipment cards (a machine without a photo is a line of text) |
| `faqs.ts` | FAQ accordion on home and service pages |
| `reviews.ts` | Testimonials section |
| `processSteps.ts` | "How It Works" steps on `/about/` |
| `estimator.ts` | Calculator rates and `pricingStatus` (only `approved` rates are ever shown as dollars; also feeds service-page price ranges) |
| `projectOptions.ts` | Shared vegetation/terrain/access options for the calculator and planner |
| `projects.ts` | Verified project case studies (ships empty; see `docs/ADDING-PROJECTS.md`) |
| `resourceSchema.ts` | Front matter rules and category labels for resource articles. The articles are Markdown files in `src/content/resources/` (file name = slug; see `docs/ADDING-ARTICLES.md`). Drafts carry `draft: true` and `[VERIFY: …]` notes; a test blocks publishing any article that still has one. Links must be same-site; a line with only `[[price-table]]` shows the calculator's prices, and a test rejects any other dollar figure in the cost article |

### Structured data (JSON-LD)

- **Wrapper component:** `src/components/Schema.astro` — outputs a `<script type="application/ld+json">` block.
- **Utility:** `src/utils/schema.ts` — exports `buildBreadcrumbSchema()`, `buildLocalBusinessSchema()` (the single LocalBusiness definition; do not hand-write copies), and `SITE_URL`.
- **Where schemas live:** inline in the `.astro` page that needs them, except frontmatter breadcrumbs, which `DefaultLayout` renders. `buildLocalBusinessSchema()` is used by the home, `/book/`, service and city pages.
- **MDX pitfall:** an `.mdx` page with a frontmatter `layout:` does not pass named slots to its layout, so `slot="head"` content is silently dropped (`tests/mdxHeadSlot.test.ts` guards this). For breadcrumbs on such a page use the `breadcrumb:` frontmatter field (`DefaultLayout` renders the JSON-LD); for anything else, use an `.astro` page.
- **LocalBusiness is a service-area business:** the Lakeland address is mailing-only and private, so it is nowhere in the repo's data and the node has city/state/ZIP but no `streetAddress` or `geo`; hours come from `contact.hours[].schema`. There is deliberately no `aggregateRating`/`review` markup (self-serving reviews aren't eligible). Build tests enforce both.
- **Titles:** `SEO.astro` appends ` | Imagine Land Works`, so hand-written titles omit the brand and stay ≤ 39 characters. A build test enforces titles ≤ 60 and descriptions 120–160 characters on indexable pages.

### Do NOT edit these files

| Path | Reason |
|---|---|
| `.astro/` | Auto-generated Astro type cache |
| `dist/` | Production build output; regenerated by `npm run build` |
| `node_modules/` | Package installs; managed by npm |

### Quick-reference: which file to edit for common tasks

| Task | Edit |
|---|---|
| Change `<title>` or `<meta description>` | Page's own `.mdx` frontmatter or `.astro` page file |
| Add/remove a service | `src/data/services.ts` and `src/data/serviceSections.ts` |
| Add a city to the service area | `src/data/serviceArea.ts` |
| Update phone/email/address | `src/data/contact.ts` |
| Change nav links | `src/components/NavBar.astro` |
| Change footer links or columns | `src/components/NavFooter.astro` |
| Edit global colors/theme | `src/assets/css/app.css` (DaisyUI theme block) |
| Edit heading/body font sizes | `src/assets/css/app.css` (`@layer base` block) |
| Change the OG share image | `scripts/generate-share-image.mjs`, which writes `src/assets/images/og-default.png` (1200×630; a build test checks every page's image size) |
| Add JSON-LD schema to a page | Import `Schema.astro`, pass a schema object; use `buildBreadcrumbSchema` from `@utils/schema` |

### Pure logic modules (unit-tested in `tests/`)

| Module | Purpose |
|---|---|
| `src/utils/estimate.ts` | `calculateEstimate()` — never returns a $0 range; unapproved/quote-only services return a custom-estimate result |
| `src/utils/planner.ts` | Rule table + `recommendServices()` and step navigation for `/plan-your-project/` |
| `src/utils/projects.ts` | `validateProject()`, `getPublishedProjects()` (throws on invalid published projects), `filterProjects()` |
| `src/utils/cityPage.ts` | City page titles/descriptions, service order and nearby cities |
| `src/utils/zip.ts` | `checkZip()` and `zipMessage()`: shared ZIP lookup and result wording for the ZIP checker and the calculator (the planner validates its own field in `planner.ts`) |
| `src/utils/jobberForm.ts` | `nextJobberState()`: loading, fallback and late-form states for `JobberForm.astro` (see `docs/JOBBER.md`) |
| `src/utils/resources.ts` | Published/related article helpers |
| `src/utils/quoteSummary.ts` | Builds the project summary kept in `sessionStorage` and shown on `/book/` (never in URLs or analytics) |

### Images

Service and project photos live in `src/assets/images/{services,projects}/` and are resolved with `resolveServiceImage()` (`src/utils/images.ts`) so Astro optimizes them. Do not put photos in `public/`. The repository is public: run `node scripts/strip-photo-location.mjs <files>` on new JPEGs before committing (a test fails on GPS data). Photos no page uses go in `src/assets/images/unused/`, because Astro copies every original in the two folders above into the build.

### Extra docs

`docs/ADDING-PROJECTS.md`, `docs/ADDING-ARTICLES.md`, `docs/JOBBER.md`, `docs/OWNER-DECISIONS.md`, `docs/content-backlog.md`.

`docs/compliance/` (legal audit and attorney notes) is local-only and gitignored: never commit it or copy its contents into tracked files. The privacy, terms and accessibility pages must describe what the site actually does: a new third-party service needs an entry in `src/data/legal.ts` and in `privacy.mdx` (tests enforce both). When a legal page's text changes, set its `effective` date in `legal.ts` to the day it goes live; leave `status` at `pending-approval` until the owner and an attorney approve it. Never write "licensed" in site copy unless a license number is on record (a test enforces this). `scripts/check-legal-dates.mjs` (run in CI) fails if a legal page is dated earlier than on `main`. Optional work (stumps, grading, hauling) is "included only when your written estimate lists it"; keep service copy consistent with `ESTIMATE_DISCLAIMER`, and write "insured", never "fully insured". After changing a browser-side dependency or font, run `node scripts/generate-third-party-notices.mjs`.

### Conversion UI

- Phone links always use `contact.phone.tel` (E.164; a build test enforces one format).
- `MobileActionBar.astro` (sticky Call / Free Estimate, below `lg`) is rendered by `DefaultLayout` and waits while a hero's own buttons (`data-hero-actions`) are on screen (`src/utils/actionBar.ts`); `/book/` uses `BookingLayout` and has none.
- Text links use `textUsHref` from `src/utils/textHandoff.ts` (built from `contact.phone.tel`). "Text this to us" buttons (`TextHandoffButton.astro`, on the calculator, planner and `/book/` summary) build an `sms:` link with the summary only when clicked, copy it too, and never send it anywhere else; see `docs/JOBBER.md`.
- Phone, text, email and estimate links carry `data-cta="call|text|email|estimate|book-fallback"` (a build test checks); `src/utils/track.ts` raises an `ilw:cta` DOM event and sends nothing. Any analytics tool needs an owner decision and a Privacy Policy update first.
- The estimate calculator has a Simple view (default: service + lot-size slider) and a Detailed view (the same slider plus site details). The slider's last step means "more than the largest size" and returns a custom estimate. ZIP never affects or blocks the price. `/?service=<slug>#estimate` opens it on that service.

### Brand icons

`public/favicon.svg` (~2 MB) and `public/images/ImagineLandWorks.png` (~1.2 MB) are sources only. `node scripts/generate-icons.mjs` builds the linked favicons, the 512px structured-data logo and the footer logo (`src/assets/images/logo-full.png`); rerun it after changing either source.

### Browser tests

`e2e/` runs against the built site on port 4329 (or `E2E_BASE_URL`). `e2e/fixtures.ts` blocks every request that is not to localhost and fails on page errors, so no test can reach Jobber: `e2e/jobber.spec.ts` mocks it. Tests tagged `@cross` also run in Firefox and WebKit, which are advisory in CI until ten clean runs in a row (then set `advisory: false` in `ci.yml`). Import `test` from `./fixtures`, not from Playwright.

### Client-side scripts

Interactive scripts follow the existing pattern: a bundled `<script>` in the `.astro` file that imports typed helpers from `src/utils/`. Avoid `define:vars` for new code.
