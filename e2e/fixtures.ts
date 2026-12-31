import { readFileSync } from "node:fs";
import { test as base, expect, type Page } from "@playwright/test";

export { expect };

export const KEY_PAGES = [
  "/",
  "/services/",
  "/services/land-clearing/",
  "/service-area/lakeland/",
  "/gallery/",
  "/about/",
  "/contact/",
  "/plan-your-project/",
  "/book/",
];

/**
 * Every request that leaves this computer is blocked, so no test can reach Jobber or the map
 * service. Tests that need Jobber add their own mock on top (e2e/jobber.spec.ts). An uncaught
 * script error fails the test.
 */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ context, page }, use) => {
      await context.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await use();
      expect(errors, "uncaught script errors").toEqual([]);
    },
    { auto: true },
  ],
});

/** Serve pages with the production Content-Security-Policy and collect anything it blocks. */
export async function applyCsp(page: Page): Promise<string[]> {
  const toml = readFileSync("netlify.toml", "utf8");
  const policy = toml.match(/Content-Security-Policy = "([^"]+)"/)![1]!;
  const violations: string[] = [];
  await page.exposeFunction("__csp", (v: string) => violations.push(v));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) =>
      (window as unknown as { __csp(v: string): void }).__csp(
        `${e.violatedDirective} ${e.blockedURI}`
      )
    );
  });
  await page.route(/^http:\/\/localhost/, async (route) => {
    if (route.request().resourceType() !== "document") return route.fallback();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), "content-security-policy": policy },
    });
  });
  return violations;
}

export const reducedMotion = (page: Page, on: boolean) =>
  page.emulateMedia({ reducedMotion: on ? "reduce" : "no-preference" });

/** Keep every value the count-up numbers pass through in `window.counts`. */
export const recordCounts = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { counts: string[] };
    w.counts = [];
    for (const el of document.querySelectorAll("[data-count]")) {
      new MutationObserver(() => w.counts.push(el.textContent!)).observe(el, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
  });
