/**
 * Guard against a silent Astro pitfall: an .mdx page that sets `layout:` in its
 * frontmatter does not pass named slots to that layout, so `slot="head"` content
 * (JSON-LD, preloads) is dropped without any error. Use an .astro page, or the
 * `breadcrumb` frontmatter field, instead.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("MDX pages", () => {
  it('never put slot="head" content in a page that uses a frontmatter layout', () => {
    const mdx = walk(join(process.cwd(), "src", "pages")).filter((f) => f.endsWith(".mdx"));
    for (const file of mdx) {
      const src = readFileSync(file, "utf8");
      const usesFrontmatterLayout = /^---[\s\S]*?^layout:/m.test(src);
      if (usesFrontmatterLayout) expect(src, file).not.toMatch(/slot=["']head["']/);
    }
  });
});
