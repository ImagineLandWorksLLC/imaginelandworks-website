import { expect, test } from "./fixtures";

test.describe("mobile menu @cross", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("moves focus in, closes on Escape and returns focus", async ({ page }) => {
    await page.goto("/");
    const button = page.locator("#menu-btn");
    const menu = page.locator("#mobile-menu");
    await button.press("Enter");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("ends in a consistent state after rapid toggling and rotation", async ({ page }) => {
    await page.goto("/");
    const button = page.locator("#menu-btn");
    for (let i = 0; i < 7; i++) await button.click({ noWaitAfter: true });
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#mobile-menu")).toBeVisible();
    await page.setViewportSize({ width: 844, height: 390 });
    const last = page.locator("#mobile-menu").getByRole("link").last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
  });
});

test.describe("gallery viewer @cross", () => {
  test("opens by keyboard, steps through, and returns focus", async ({ page }) => {
    await page.goto("/gallery/");
    const tile = page.locator("[data-gallery-tile][data-full]").first();
    const dialog = page.locator("#gallery-lightbox");
    await tile.press("Enter");
    await expect(dialog).toBeVisible();
    await expect(page.locator("#lightbox-stage img")).toBeVisible();
    await expect
      .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
      .toBe(true);
    const position = page.locator("#lightbox-counter");
    await expect(position).toHaveText(/^1 of /);
    await page.keyboard.press("ArrowRight");
    await expect(position).toHaveText(/^2 of /);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(tile).toBeFocused();
  });

  // Safari does not focus a link that is clicked, so the page has to give focus back itself.
  test("returns focus after a click too", async ({ page }) => {
    await page.goto("/gallery/");
    const tile = page.locator("[data-gallery-tile][data-full]").first();
    await tile.click();
    await expect(page.locator("#gallery-lightbox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#gallery-lightbox")).toBeHidden();
    await expect(tile).toBeFocused();
  });

  test("survives rapid opening and closing", async ({ page }) => {
    await page.goto("/gallery/");
    const tile = page.locator("[data-gallery-tile][data-full]").first();
    for (let i = 0; i < 5; i++) {
      await tile.press("Enter");
      await page.keyboard.press("Escape");
    }
    await tile.press("Enter");
    await page.waitForTimeout(500); // longer than any closing fade left over from the loop
    await expect(page.locator("#lightbox-stage img")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#lightbox-stage > *")).toHaveCount(0);
  });
});

test("home page loads without errors @cross", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Land Clearing & Excavation in Lakeland, FL");
  await expect(page.locator("#est-result")).toContainText("$");
});
