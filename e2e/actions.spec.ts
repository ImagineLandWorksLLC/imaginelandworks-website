import { expect, test } from "./fixtures";

test.describe("phone action bar", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  for (const path of ["/", "/services/land-clearing/", "/service-area/lakeland/"]) {
    test(`waits for the opening buttons to leave the screen on ${path}`, async ({ page }) => {
      await page.goto(path);
      const bar = page.locator("[data-action-bar]");
      const button = page.locator("[data-hero-actions] a").first();
      await button.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await expect(bar).toBeHidden();
      await page.evaluate(() => window.scrollTo(0, 2000));
      await expect(bar).toBeVisible();
      await button.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await expect(bar).toBeHidden();
    });
  }

  test("is there from the start on pages without opening buttons", async ({ page }) => {
    await page.goto("/gallery/");
    await expect(page.locator("[data-action-bar]")).toBeVisible();
  });

  test("makes way for the open menu", async ({ page }) => {
    await page.goto("/gallery/");
    await page.locator("#menu-btn").click();
    await expect(page.locator("[data-action-bar]")).toBeHidden();
  });

  for (const path of ["/", "/services/land-clearing/", "/service-area/lakeland/"]) {
    test(`never covers the focused control on ${path}`, async ({ page }) => {
      await page.goto(path);
      const covered: string[] = [];
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press("Tab");
        const text = await page.evaluate(() => {
          const el = document.activeElement;
          const bar = document.querySelector("[data-action-bar]");
          if (!el || el === document.body || !bar?.checkVisibility({ visibilityProperty: true }) || bar.contains(el)) return null;
          const box = el.getBoundingClientRect();
          if (box.width < 2) return null;
          return box.bottom > bar.getBoundingClientRect().top + 1 ? (el.textContent || el.tagName).trim() : null;
        });
        if (text) covered.push(text);
      }
      expect(covered).toEqual([]);
    });
  }
});

test.describe("phone action bar without JavaScript", () => {
  test.use({ viewport: { width: 390, height: 800 }, javaScriptEnabled: false });
  test("is always there", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-action-bar]")).toBeVisible();
  });
});

test("service card links are named by the service alone", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: "Land Clearing", exact: true }).first();
  await expect(link).toBeVisible();
  // The whole card still works as the link: click its photo.
  const card = page.locator(".service-card").first();
  await card.scrollIntoViewIfNeeded();
  await card.click({ position: { x: 60, y: 60 } });
  await expect(page).toHaveURL(/\/services\/land-clearing\/$/);
});

test("a job video that can't load says so and links to the file", async ({ page }) => {
  await page.route("**/*.mp4", (route) => route.abort());
  await page.goto("/gallery/");
  await page.locator("[data-video]").first().click();
  await expect(page.locator("#lightbox-stage [data-video-failed]")).toContainText("didn't load");
});

test("a blocked map background is explained and the pins stay", async ({ page }) => {
  // The fixtures already block the map service.
  await page.goto("/service-area/");
  await page.locator("[data-service-map]").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-map-note]")).toBeVisible();
  await expect(page.locator(".leaflet-marker-icon")).toHaveCount(9);
});
