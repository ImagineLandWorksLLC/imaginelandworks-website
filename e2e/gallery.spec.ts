import { expect, test } from "./fixtures";

test("the filter in use looks different from the others", async ({ page }) => {
  await page.goto("/gallery/");
  const chips = page.locator(".gallery-chip");
  const colour = (i: number) => chips.nth(i).evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await colour(0)).not.toBe(await colour(1));
  await chips.nth(1).click();
  await page.mouse.move(0, 0);
  await expect.poll(() => colour(0)).not.toBe(await colour(1));
  await expect(chips.nth(1).locator("input")).toBeChecked();
});

test("the photos do not jump when the filter appears", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { cls: number };
    w.cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number })[])
        w.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/gallery/");
  await expect(page.locator("[data-gallery-filter]")).toBeVisible();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBeLessThan(0.02);
});

test.describe("gallery links", () => {
  test("a new-tab click is left to the browser, a plain click opens the viewer", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "needs a keyboard and mouse");
    await page.goto("/gallery/");
    const tile = page.locator("[data-gallery-tile][data-full]").first();
    const [tab] = await Promise.all([
      page.context().waitForEvent("page"),
      tile.click({ modifiers: ["ControlOrMeta"] }),
    ]);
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
    test("the filter, which needs JavaScript, is not shown", async ({ page }) => {
      await page.goto("/gallery/");
      await expect(page.locator("[data-gallery-filter]")).toBeHidden();
      expect(await page.locator("[data-gallery-filter]").boundingBox()).toBeNull();
    });

    test("every tile opens its own file", async ({ page, request }) => {
      await page.goto("/gallery/");
      const files = await page
        .locator("a[data-gallery-tile]")
        .evaluateAll((els) => els.map((el) => el.getAttribute("href")!));
      expect(files.length).toBeGreaterThan(15);
      for (const file of files) expect((await request.head(file)).ok(), file).toBe(true);
    });
  });
});
