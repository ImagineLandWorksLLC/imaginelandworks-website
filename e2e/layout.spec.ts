import { expect, KEY_PAGES, test } from "./fixtures";

const overflow = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;

test.describe("no sideways scroll", () => {
  // One browser is enough: this checks the layout, and sets its own sizes.
  test.skip(({ isMobile }) => isMobile, "sizes are set here");

  for (const path of KEY_PAGES) {
    test(path, async ({ page }) => {
      await page.goto(path);
      for (const width of [320, 344, 360, 375, 390, 412, 768, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(overflow), `${width}px`).toBeLessThanOrEqual(0);
      }
      // 1280px screen zoomed to 200% (640px); 400% is the 320px case above. Then a rotated phone.
      for (const [width, height] of [
        [640, 450],
        [844, 390],
      ] as const) {
        await page.setViewportSize({ width, height });
        expect(await page.evaluate(overflow), `${width}x${height}`).toBeLessThanOrEqual(0);
      }
    });
  }
});

test("larger browser text does not push the page sideways", async ({
  page,
  browserName,
  isMobile,
}) => {
  test.skip(browserName !== "chromium" || isMobile, "uses a Chromium setting");
  const client = await page.context().newCDPSession(page);
  // The header has the tightest row: check it at close steps, at two text sizes.
  for (const standard of [20, 24]) {
    await client.send("Page.setFontSizes", { fontSizes: { standard, fixed: 20 } });
    await page.goto("/book/");
    await page.evaluate(() => document.fonts.ready);
    const tooWide: number[] = [];
    for (let width = 280; width <= 1100; width += 10) {
      await page.setViewportSize({ width, height: 900 });
      if ((await page.evaluate(overflow)) > 0) tooWide.push(width);
    }
    expect(tooWide, `${standard}px text`).toEqual([]);
  }
  for (const path of ["/", "/book/", "/gallery/"]) {
    await page.goto(path);
    expect(
      parseFloat(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
    ).toBeGreaterThan(20);
    for (const width of [390, 480, 500, 540, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(overflow), `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});
