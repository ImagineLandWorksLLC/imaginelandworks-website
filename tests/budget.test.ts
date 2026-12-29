/** Page-weight budgets for the built site. Raise a number only on purpose, with a reason in the commit. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";

const DIST = resolve(__dirname, "../dist");
const KB = 1024;
const BUDGET = { htmlGzip: 35 * KB, css: 150 * KB, js: 24 * KB };

const pages = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pages(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : [],
  );

describe.skipIf(!existsSync(DIST))("page weight", () => {
  it.each(Object.entries(BUDGET))("keeps every page within the %s budget", (kind, max) => {
    for (const file of pages(DIST)) {
      const html = readFileSync(file, "utf8");
      const assets = [...new Set([...html.matchAll(/(?:src|href)="(\/_astro\/[^"]+\.(?:css|js))"/g)].map((m) => m[1]!))];
      const size =
        kind === "htmlGzip"
          ? gzipSync(html).length
          : assets.filter((a) => a.endsWith(kind)).reduce((sum, a) => sum + statSync(join(DIST, a)).size, 0);
      expect(size, `${relative(DIST, file)} ${kind}`).toBeLessThanOrEqual(max);
    }
  });
});
