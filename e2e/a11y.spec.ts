import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { applyCsp, expect, KEY_PAGES, reducedMotion, test } from "./fixtures";

const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
  ).toEqual([]);
}

for (const path of [...KEY_PAGES, "/service-area/", "/privacy/", "/404.html"]) {
  test(`${path} passes axe`, async ({ page }) => {
    await reducedMotion(page, true);
    await page.goto(path);
    await expectAccessible(page);
  });
}

test("open menu passes axe", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the menu is for small screens");
  await reducedMotion(page, true);
  await page.goto("/");
  await page.locator("#menu-btn").click();
  await expectAccessible(page);
});

test("open gallery viewer passes axe", async ({ page }) => {
  await reducedMotion(page, true);
  await page.goto("/gallery/");
  await page.locator("[data-gallery-tile][data-full]").first().press("Enter");
  await expect(page.locator("#lightbox-stage img")).toBeVisible();
  await expectAccessible(page);
});

test("the production security policy blocks nothing the site needs", async ({ page }) => {
  const violations = await applyCsp(page);
  for (const path of ["/", "/gallery/", "/book/"]) {
    await page.goto(path);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("networkidle");
  }
  expect(violations).toEqual([]);
});
