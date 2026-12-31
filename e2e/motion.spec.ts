import type { Locator, Page } from "@playwright/test";
import { expect, KEY_PAGES, reducedMotion, test } from "./fixtures";

/** Position (within the parent), size and independent transforms of an element and its contents. */
const geometry = (target: Locator) =>
  target.evaluate(async (root) => {
    await document.fonts.ready;
    const origin = root.parentElement!.getBoundingClientRect();
    return [root, ...root.querySelectorAll("*")].map((el) => {
      const box = el.getBoundingClientRect();
      const [x, y, width, height] = [box.x - origin.x, box.y - origin.y, box.width, box.height].map(
        (n) => n.toFixed(2)
      );
      const { translate, scale, rotate } = getComputedStyle(el);
      return [x, y, width, height, translate, scale, rotate].join(" ");
    });
  });

async function hover(page: Page, target: Locator) {
  await target.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.mouse.move(0, 0);
  const before = await geometry(target);
  await target.hover();
  await page.waitForTimeout(350); // well past the 150ms hover time
  return { before, after: await geometry(target) };
}

test.describe("hover", () => {
  test.skip(({ isMobile }) => isMobile, "needs a mouse");
  test.beforeEach(async ({ page }) => {
    // Without this the hover tests would pass without testing anything.
    expect(await page.evaluate(() => matchMedia("(hover: hover)").matches)).toBe(true);
  });

  for (const [name, path, selector] of [
    ["service card", "/", ".service-card"],
    ["equipment card", "/about/", "#equipment li"],
    ["gallery tile", "/gallery/", "[data-gallery-tile][data-full]"],
  ] as const) {
    test(`${name} does not move with reduced motion`, async ({ page }) => {
      await reducedMotion(page, true);
      await page.goto(path);
      const { before, after } = await hover(page, page.locator(selector).first());
      expect(after).toEqual(before);
    });
  }

  test("only the arrow moves on a service card", async ({ page }) => {
    await page.goto("/");
    const card = page.locator(".service-card").first();
    const box = await card.boundingBox();
    const { before, after } = await hover(page, card);
    const moved = after.filter((g, i) => g !== before[i]);
    expect(moved.length).toBeGreaterThan(0);
    // The arrow slides; its own lines go with it. Nothing else may move or resize.
    const arrow = await card.evaluate((root) => {
      const icon = [...root.querySelectorAll("svg")].at(-1)!;
      const all = [root, ...root.querySelectorAll("*")];
      return all.flatMap((el, i) =>
        el === icon.parentElement || el === icon || icon.contains(el) ? [i] : []
      );
    });
    const movedAt = after.flatMap((g, i) => (g === before[i] ? [] : [i]));
    expect(movedAt.filter((i) => !arrow.includes(i))).toEqual([]);
    expect(moved.some((g) => g.includes("3px"))).toBe(true);
    expect((await card.boundingBox())!.width).toBe(box!.width);
    expect(after[0]).toBe(before[0]);
  });
});

test.describe("nothing is hidden while the page loads or scrolls", () => {
  for (const path of [...KEY_PAGES, "/terms/"]) {
    test(path, async ({ page }) => {
      await page.goto(path);
      const invisible = await page.evaluate(async () => {
        const found: string[] = [];
        // At the top, then after each jump down the page, with no time for a fade to finish.
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
          scrollTo({ top: y, behavior: "instant" });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          found.push(...check());
        }
        return found;
        function check() {
          const faded = [
            ...document.querySelectorAll("main section, main section > div, main li"),
          ].filter(
            (el) =>
              el.getBoundingClientRect().height > 0 &&
              !el.closest("details:not([open])") && // closed by design until the visitor opens it
              !el.checkVisibility({ opacityProperty: true })
          );
          // Anything that can take focus must be visible (the before/after slider's range input sits
          // under its own drawn handle; sr-only inputs have a visible label).
          const focusable = [
            ...document.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea"),
          ].filter(
            (el) =>
              !el.matches(".ba-range, .sr-only, [tabindex='-1']") &&
              el.checkVisibility({ visibilityProperty: true }) &&
              !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })
          );
          return [...faded, ...focusable].map((el) => el.outerHTML.slice(0, 80));
        }
      });
      expect(invisible).toEqual([]);
    });
  }
});

test("gallery viewer fades without moving, and is instant with reduced motion", async ({
  page,
}) => {
  await page.goto("/gallery/");
  const tile = page.locator("[data-gallery-tile][data-full]").first();
  // Transitions running on the viewer or its box (DaisyUI also fades the page's own background).
  const animated = () =>
    page
      .locator("#gallery-lightbox")
      .evaluate((el) =>
        el.getAnimations({ subtree: true }).map((a) => (a as CSSTransition).transitionProperty)
      );
  const box = page.locator("#gallery-lightbox .modal-box");

  // Opened and read in one step, so the short fade cannot be over before it is checked.
  const running = await tile.evaluate((el: HTMLElement) => {
    el.click();
    return document
      .getElementById("gallery-lightbox")!
      .getAnimations({ subtree: true })
      .map((a) => (a as CSSTransition).transitionProperty);
  });
  expect(running).toContain("opacity");
  expect(running).not.toContain("scale");
  expect(running).not.toContain("translate");
  await expect(box).toHaveCSS("scale", "none");
  await page.keyboard.press("Escape");

  await reducedMotion(page, true);
  await page.waitForTimeout(300);
  await tile.press("Enter");
  expect(await animated()).toEqual([]);
  await expect(box).toHaveCSS("opacity", "1");
  await page.keyboard.press("Escape");
  expect(await animated()).toEqual([]);
});

test("turning on reduced motion mid-animation shows the finished state", async ({ page }) => {
  await page.goto("/about/");
  await page.locator("#hiw-track").scrollIntoViewIfNeeded();
  await reducedMotion(page, true);
  await expect(page.locator(".hiw-step.is-active")).toHaveCount(4, { timeout: 300 });
  // The line and tractor only show on wide screens.
  if (await page.locator("#hiw-fill").isVisible()) {
    await expect(page.locator("#hiw-fill")).toHaveCSS("transform", "none", { timeout: 300 });
  }
});

test("404 grass stays still with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 400 });
  await page.goto("/404.html");
  const grass = page.locator("#grass-scene");
  await page.evaluate(() => scrollTo(0, 200));
  await expect(grass).toHaveAttribute("style", /translateY\(-/);
  await reducedMotion(page, true);
  await expect(grass).not.toHaveAttribute("style", /translateY/);
});

test("the header does not animate a resize with reduced motion", async ({ page, isMobile }) => {
  test.skip(isMobile, "sizes are set here");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 820, height: 800 });
  await page.goto("/about/");
  await page.setViewportSize({ width: 1024, height: 800 });
  const running = await page.evaluate(
    () => document.querySelector(".nav-bar")!.getAnimations().length
  );
  expect(running).toBe(0);
});
