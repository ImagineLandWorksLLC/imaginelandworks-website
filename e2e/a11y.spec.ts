import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** One page per template. */
const PAGES = [
  "/",
  "/services/",
  "/services/land-clearing/",
  "/services/tree-work/",
  "/resources/",
  "/resources/land-clearing-cost-florida/",
  "/gallery/",
  "/service-area/",
  "/service-area/lakeland/",
  "/book/",
  "/plan-your-project/",
  "/contact/",
  "/about/",
  "/maintenance-plans/",
  "/privacy/",
  "/404.html",
];

const VIEWPORTS = { phone: { width: 360, height: 740 }, desktop: { width: 1280, height: 800 } };

// Third-party embeds (Jobber, map tiles) are not ours to test and would make runs depend on the network.
test.beforeEach(async ({ page }) => {
  await page.route(/^(?!http:\/\/localhost)/, (route) => route.abort());
});

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test.describe(size, () => {
    test.use({ viewport });

    for (const path of PAGES) {
      test(`${path} has no WCAG violations or sideways scroll`, async ({ page }) => {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      });
    }
  });
}

/** Text of the focused element when it sits behind the fixed bottom bar, else null. */
const behindBar = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    const bar = document.querySelector("[data-action-bar]");
    if (!el || el === document.body || !bar || bar.contains(el)) return null;
    const box = el.getBoundingClientRect();
    if (box.width < 2) return null;
    return box.bottom > bar.getBoundingClientRect().top + 1 ? (el.textContent ?? el.tagName).trim() : null;
  });

test.describe("phone keyboard and menu", () => {
  test.use({ viewport: VIEWPORTS.phone });

  for (const path of ["/", "/services/land-clearing/", "/service-area/lakeland/"]) {
    test(`${path}: focus never goes behind the action bar`, async ({ page }) => {
      await page.goto(path);
      const hidden: string[] = [];
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press("Tab");
        const text = await behindBar(page);
        if (text) hidden.push(text);
      }
      expect(hidden).toEqual([]);
    });
  }

  test("the open menu replaces the action bar", async ({ page }) => {
    await page.goto("/services/lawn-care/");
    const bar = page.locator("[data-action-bar]");
    await expect(bar).toBeVisible();
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(bar).toBeHidden();
  });
});
