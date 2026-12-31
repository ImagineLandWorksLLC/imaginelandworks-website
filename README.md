# Imagine Land Works Website

Marketing site for **Imagine Land Works**, a land clearing and excavation company based in Lakeland, FL. Live at [imaginelandworks.com](https://imaginelandworks.com).

Built with [Astro 7](https://astro.build), Tailwind CSS v4 and DaisyUI v5. Hosted on Netlify.

## Local development

Requires Node 22.23.4 or later.

```sh
npm install
npm run dev       # http://localhost:3030
npm run build     # Production build in dist/
npm run preview   # Serve the production build locally
npm run lint      # ESLint
npm test          # Unit tests, plus checks on dist/ (run the build first)
npm run test:e2e  # Browser and accessibility tests on dist/ (first time: npx playwright install chromium firefox)
```

No environment variables are required. `.env.example` describes one optional setting.

## Making changes

1. Create a branch and open a pull request to `main`.
2. GitHub Actions runs lint, build and tests. Netlify adds a preview link to the pull request.
3. Merging to `main` deploys to the live site.

## Project structure

```
src/
├── assets/        # Global CSS and theme, icons, and images that Astro optimizes
├── components/    # Astro components
├── data/          # Site content as typed data files
├── layouts/       # Page shells: default, booking and legal
├── pages/         # Routes (.astro and .mdx)
└── utils/         # Tested logic and browser scripts
public/            # Files served as they are: fonts, favicons, robots.txt
tests/             # Unit tests and checks on the built site
netlify/plugins/   # Submits page URLs to IndexNow after a production deploy
```

Service, city, project and article pages are generated from the files in `src/data/`.

## Editing content

| To change | Edit |
|---|---|
| Phone, email, address, hours, social links, Jobber form IDs | `src/data/contact.ts` |
| Services | `src/data/services.ts` (cards) and `src/data/serviceSections.ts` (full pages) |
| Cities served | `src/data/serviceArea.ts` |
| Calculator prices | `src/data/estimator.ts` (only prices marked `approved` are shown) |
| Testimonials | `src/data/reviews.ts` |
| FAQs | `src/data/faqs.ts` |
| "By the Numbers" | `src/data/metrics.ts` |
| Equipment | `src/data/equipment.ts` |
| Colors and fonts | `src/assets/css/app.css` |
| Page title and description | The page's own file in `src/pages/`; services use `serviceSections.ts` |

Guides:

- [Add service and gallery photos](src/assets/images/services/README.md). Photos go in `src/assets/images/`, not `public/`.
- [Add a project case study](docs/ADDING-PROJECTS.md)
- [Add a resource article](docs/ADDING-ARTICLES.md)
- [How the Jobber estimate form works](docs/JOBBER.md)
- [Decisions that need the owner](docs/OWNER-DECISIONS.md)

[CLAUDE.md](CLAUDE.md) has the detailed architecture notes, design rules and known pitfalls.

## Deployment

`netlify.toml` holds the build command, Node version, security headers and caching rules. Its Content-Security-Policy blocks any outside script, image, font or request that is not listed, so a new third-party service must be added there. It must also be added to `src/data/legal.ts` and the privacy policy.

## Search indexing

- Production pages are indexable unless they set `noindex: true`, as the privacy and terms pages do. A new `noindex` page must also be added to the sitemap filter in `astro.config.mjs`.
- The dev server adds a `noindex` tag, and Netlify sends a `noindex` header on deploy previews.
