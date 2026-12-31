import { expect, KEY_PAGES, test } from "./fixtures";

// Desktop browsers can draw scrollbars that take up space, and screen-width media queries count
// them. Playwright hides scrollbars by default, which hid a header that was 2 to 9px too wide.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

test.describe("no sideways scroll with a scrollbar that takes up space", () => {
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "Chromium flag");

  for (const path of KEY_PAGES) {
    test(path, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const tooWide: string[] = [];
      for (let width = 280; width <= 480; width += 5) {
        await page.setViewportSize({ width, height: 800 });
        const size = await page.evaluate(() => {
          const root = document.documentElement;
          return { bar: innerWidth - root.clientWidth, extra: root.scrollWidth - root.clientWidth };
        });
        expect(size.bar, "the scrollbar takes up space").toBeGreaterThan(0);
        if (size.extra > 0) tooWide.push(`${width}px by ${size.extra}px`);
      }
      expect(tooWide).toEqual([]);
    });
  }
});
