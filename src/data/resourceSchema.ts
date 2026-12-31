// Front matter rules for the articles in src/content/resources/. Shared by the content
// collection (src/content.config.ts) and the tests.
import { z } from "astro/zod";

export const resourceCategoryLabels = {
  "pricing-planning": "Pricing & Planning",
  "regulations-permitting": "Regulations & Permitting",
  "building-tips": "Building Tips",
  maintenance: "Property Maintenance",
} as const;

export type ResourceCategory = keyof typeof resourceCategoryLabels;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use a quoted yyyy-mm-dd date");

export const resourceSchema = z.strictObject({
  eyebrow: z.string(),
  category: z.enum(
    Object.keys(resourceCategoryLabels) as [ResourceCategory, ...ResourceCategory[]]
  ),
  /** Drafts are excluded from pages, the index, and the sitemap. New articles should start as drafts. */
  draft: z.boolean().optional(),
  title: z.string().min(1),
  shortDescription: z.string().min(1),
  /** Without the brand, which SEO.astro appends. */
  seoTitle: z.string().min(1).max(39),
  seoDescription: z.string().min(120).max(160),
  publishDate: isoDate,
  updatedDate: isoDate.optional(),
  faqs: z.array(z.strictObject({ question: z.string(), answer: z.string() })).optional(),
  relatedServiceSlugs: z.array(z.string()).optional(),
});

/** One article's details. The slug is its file name; the body is rendered from the Markdown. */
export type Resource = z.infer<typeof resourceSchema> & { slug: string };
