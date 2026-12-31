import { expect, KEY_PAGES, test } from "./fixtures";

// 44px is our own goal for the controls people need on a phone (WCAG 2.2 AA asks for 24px or
// enough space around the control, which axe checks). Links inside a sentence are left alone.
const CONTROLS = ".btn, .input, .select, .tap, .tap-square, [data-cta]";

test.describe("controls are finger-sized", () => {
  test.skip(({ isMobile }) => !isMobile, "touch screens only");

  for (const path of [...KEY_PAGES, "/terms/", "/maintenance-plans/"]) {
    test(path, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => scrollTo(0, 800));
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        const small = await page.locator(CONTROLS).evaluateAll((els) =>
          els
            .filter(
              (el) =>
                el.checkVisibility({ visibilityProperty: true }) &&
                getComputedStyle(el).display !== "inline" &&
                !el.closest("footer li")
            )
            .map((el) => ({ el: el.outerHTML.slice(0, 90), h: el.getBoundingClientRect().height }))
            .filter(({ h }) => h < 43.99)
        );
        expect(small, `${width}px`).toEqual([]);
      }
    });
  }

  test("viewer buttons, planner steps and form fields", async ({ page }) => {
    await page.goto("/gallery/");
    await page.locator("[data-gallery-tile][data-full]").first().press("Enter");
    for (const button of await page.locator("#gallery-lightbox .tap-square").all()) {
      const box = (await button.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.99);
    }
    await page.goto("/");
    await page.getByRole("button", { name: "Detailed" }).click();
    for (const field of await page
      .locator("[data-estimate-calculator] :is(.input, .select)")
      .all()) {
      expect((await field.boundingBox())!.height).toBeGreaterThanOrEqual(43.99);
      // Under 16px, iPhones zoom the page when the field is tapped.
      expect(
        parseFloat(await field.evaluate((el) => getComputedStyle(el).fontSize))
      ).toBeGreaterThanOrEqual(16);
    }
  });
});

test("keyboard focus is always visible", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard");
  for (const path of ["/", "/gallery/", "/book/", "/terms/"]) {
    await page.goto(path);
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        if (el === document.body) return null;
        // Controls drawn by a neighbour or label show their ring there.
        const shown = [el, el.closest("label"), el.closest(".collapse")].filter(
          Boolean
        ) as Element[];
        return {
          el: el.outerHTML.slice(0, 80),
          visible:
            el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
            el.matches(".collapse > input"),
          ring: shown.some((e) => {
            const s = getComputedStyle(e);
            return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
          }),
        };
      });
      if (focus) expect(focus).toMatchObject({ visible: true, ring: true });
    }
  }
});
