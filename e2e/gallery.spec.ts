import { expect, test } from "./fixtures";

test.describe("gallery links", () => {
  test("a new-tab click is left to the browser, a plain click opens the viewer", async ({ page, isMobile }) => {
    test.skip(isMobile, "needs a keyboard and mouse");
    await page.goto("/gallery/");
    const tile = page.locator("[data-gallery-tile][data-full]").first();
    const [tab] = await Promise.all([page.context().waitForEvent("page"), tile.click({ modifiers: ["ControlOrMeta"] })]);
    await tab.close();
    await expect(page.locator("#gallery-lightbox")).toBeHidden();
    await tile.click();
    await expect(page.locator("#gallery-lightbox")).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();
    await expect(tile).toBeFocused();
  });

  test("a video plays in the viewer and stops when it closes", async ({ page }) => {
    await page.goto("/gallery/");
    await page.locator("[data-video]").first().click();
    const video = page.locator("#lightbox-stage video");
    await expect(video).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(video).toHaveCount(0);
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("every tile opens its own file", async ({ page, request }) => {
      await page.goto("/gallery/");
      const files = await page.locator("a[data-gallery-tile]").evaluateAll((els) => els.map((el) => el.getAttribute("href")!));
      expect(files.length).toBeGreaterThan(15);
      for (const file of files) expect((await request.head(file)).ok(), file).toBe(true);
    });
  });
});
