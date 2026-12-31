# Adding a resource article

Each article is one Markdown file in [src/content/resources/](../src/content/resources/). The file name is the
URL: `my-article.md` is published at `/resources/my-article/`. **Never rename a published article.**

## Steps

1. Copy an existing file. Fill in the details between the `---` lines: `category` (`pricing-planning`,
   `regulations-permitting`, `building-tips`, or `maintenance`), `eyebrow`, `title`, `shortDescription`,
   `seoTitle` (39 characters or fewer, with no brand: the site appends " | Imagine Land Works"),
   `seoDescription` (120–160 characters, naming the service and Lakeland or Polk County) and
   `publishDate` (`"yyyy-mm-dd"`, in quotes). The build stops with a message if one is wrong;
   the rules are in [src/data/resourceSchema.ts](../src/data/resourceSchema.ts).
2. Write the article below the second `---`. Start sections with `##`, and `###` under those. Links, lists
   and tables work: `[forestry mulching](/services/mulching/)`. Internal links start and end with `/`;
   links to other sites are not allowed (a test checks). A line with only `[[price-table]]` shows the
   calculator's planning prices.
3. Add `relatedServiceSlugs` so the article links to services. Related articles are chosen automatically
   from the same category and shared services.
4. Add `faqs` only for questions that are answered on the page (they become FAQPage structured data).
5. Set `updatedDate` whenever you materially change a published article.
6. **Start new articles with `draft: true`.** Drafts are not built, listed, or put in the sitemap. Remove
   `draft` only after the article has been reviewed.

Keep source notes as `#` comments between the `---` lines. They are never published. Do not use HTML
comments in the text: visitors can read those in the page source.

## Review checklist before un-drafting

- [ ] Every legal, permitting, licensing, and safety claim has been checked against an authoritative source
      (county/state agency pages) and the source is noted in the pull request.
- [ ] No prices or guarantees unless the owner approved them.
- [ ] Practical and specific to Central Florida; no keyword stuffing.
- [ ] Headings go h2 → h3 in order (the page title is the only h1).

See [content-backlog.md](./content-backlog.md) for planned articles and outlines.
