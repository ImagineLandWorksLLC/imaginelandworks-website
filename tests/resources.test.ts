import { describe, expect, it } from "vitest";
import { estimateServices } from "@data/estimator";
import { calculateEstimate, formatMoney } from "@utils/estimate";
import { richText } from "@utils/richText";
import { resources } from "@data/resources";
import type { Resource } from "@data/resources";
import { formatResourceDate, getPublishedResources, getRelatedResources } from "@utils/resources";

const make = (over: Partial<Resource>): Resource => ({
  slug: "a",
  eyebrow: "x",
  category: "pricing-planning",
  title: "A",
  shortDescription: "",
  seoTitle: "A",
  seoDescription: "A",
  publishDate: "2026-01-01",
  body: [],
  relatedServiceSlugs: ["land-clearing"],
  ...over,
});

describe("getPublishedResources", () => {
  it("excludes drafts and sorts newest first", () => {
    const list = [
      make({ slug: "old", publishDate: "2026-01-01" }),
      make({ slug: "draft", draft: true, publishDate: "2026-06-01" }),
      make({ slug: "new", publishDate: "2026-03-01" }),
    ];
    expect(getPublishedResources(list).map((r) => r.slug)).toEqual(["new", "old"]);
  });

  it("keeps every published article at its original slug", () => {
    expect(getPublishedResources(resources).map((r) => r.slug).sort()).toEqual([
      "excavation-pricing-factors-polk-county",
      "how-often-bush-hog-central-florida",
      "land-clearing-cost-florida",
      "land-clearing-permits-florida",
      "land-prep-mistakes-home-build",
    ]);
  });
});

describe("getRelatedResources", () => {
  it("prefers same-category articles, never returns itself or drafts", () => {
    const current = make({ slug: "cur" });
    const list = [
      current,
      make({ slug: "same-cat", category: "pricing-planning", relatedServiceSlugs: [] }),
      make({ slug: "shared-service", category: "building-tips" }),
      make({ slug: "draft", draft: true }),
      make({ slug: "unrelated", category: "building-tips", relatedServiceSlugs: ["pond-cleaning"] }),
    ];
    const related = getRelatedResources(current, list, 3).map((r) => r.slug);
    expect(related[0]).toBe("same-cat");
    expect(related).toContain("shared-service");
    expect(related).not.toContain("cur");
    expect(related).not.toContain("draft");
    expect(related).not.toContain("unrelated");
  });
});

describe("resource data", () => {
  it("has unique slugs and ISO publish dates", () => {
    const slugs = resources.map((r) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const r of resources) expect(r.publishDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("formats dates without timezone drift", () => {
    expect(formatResourceDate("2026-01-15")).toBe("January 15, 2026");
  });
});

describe("article drafts", () => {
  it("never publishes an article that still has an unverified claim", () => {
    for (const r of getPublishedResources(resources)) {
      const text = JSON.stringify(r);
      expect(text, r.slug).not.toContain("[VERIFY");
    }
  });

  it("keeps drafts ready for the SEO limits once they are verified", () => {
    for (const r of resources.filter((r) => r.draft)) {
      expect(r.seoTitle.length, r.slug).toBeLessThanOrEqual(39);
      expect(r.seoDescription.length, r.slug).toBeGreaterThanOrEqual(120);
      expect(r.seoDescription.length, r.slug).toBeLessThanOrEqual(160);
    }
  });
});


describe("article prices", () => {
  const article = resources.find((r) => r.slug === "land-clearing-cost-florida")!;
  const text = [...article.body.flatMap((s) => s.paragraphs.flat()), ...article.faqs!.map((f) => f.answer)].join("\n");

  it("only quotes ranges the calculator gives for an approved service", () => {
    const allowed = new Set(
      estimateServices
        .filter((s) => s.pricingStatus === "approved")
        .flatMap((s) => [0.25, 0.5, 1, 2, 5].map((acres) => calculateEstimate(s, { acres })))
        .flatMap((r) => (r.kind === "range" ? [`${formatMoney(r.low)} to ${formatMoney(r.high)}`] : [])),
    );
    const quoted = text.match(/\$[\d,]+\d to \$[\d,]+\d/g) ?? [];
    expect(quoted.length).toBeGreaterThan(10);
    expect(quoted.filter((q) => !allowed.has(q))).toEqual([]);
    // No loose dollar figures outside those ranges.
    expect(text.replace(/\$[\d,]+\d to \$[\d,]+\d/g, "")).not.toContain("$");
  });
});

describe("richText", () => {
  it("renders bold and same-site links, and escapes everything else", () => {
    expect(richText("**A** & <b>")).toBe("<strong>A</strong> &amp; &lt;b&gt;");
    expect(richText("[cost](/book/)")).toContain('<a href="/book/"');
    expect(richText("[x](https://example.com/)")).not.toContain("<a");
    expect(richText("[x](//example.com/)")).not.toContain("<a");
  });
});
