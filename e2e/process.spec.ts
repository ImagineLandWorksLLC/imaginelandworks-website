import type { Page } from "@playwright/test";
import { expect, recordCounts, reducedMotion, test } from "./fixtures";

/** How far the tractor's centre is from the last step's icon, in pixels. */
const offset = (page: Page) =>
  page.evaluate(() => {
    const centre = (el: Element) => {
      const { x, width } = el.getBoundingClientRect();
      return x + width / 2;
    };
    return Math.abs(
      centre(document.querySelector("#hiw-marker")!) -
        centre([...document.querySelectorAll(".hiw-icon")].at(-1)!)
    );
  });

test.describe("How It Works tractor @cross", () => {
  test.skip(({ isMobile }) => isMobile, "the tractor only shows on wide screens");

  // Steps through the animation instead of watching it, so it works however slowly a browser draws.
  test("drives the whole line in under a second, without widening the page", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const trip = await page.evaluate(async () => {
      const rail = document.querySelector<HTMLElement>(".hiw-rail")!;
      const root = document.documentElement;
      // Start it here and read it at once, before a slow browser can finish it.
      const line = document.querySelector<HTMLElement>(".hiw-line")!;
      line.classList.add("is-done");
      const animation = rail.getAnimations()[0]!;
      const total = Number(animation.effect!.getComputedTiming().endTime);
      animation.pause();
      const at = [0, 0.25, 0.5, 0.75, 0.999].map((part) => {
        animation.currentTime = total * part;
        return { x: rail.getBoundingClientRect().x, extra: root.scrollWidth - root.clientWidth };
      });
      animation.finish();
      line.classList.remove("is-done");
      return { total, x: at.map((p) => p.x), widest: Math.max(...at.map((p) => p.extra)) };
    });
    expect(trip.total).toBeLessThanOrEqual(1000);
    expect(trip.x).toEqual([...trip.x].sort((a, b) => a - b)); // always forwards
    expect(trip.x.at(-1)! - trip.x[0]!).toBeGreaterThan(500);
    expect(trip.widest).toBe(0);
    // Scrolling to it is what starts it for visitors. Keep nudging, as a hand would: WebKit in CI
    // can go seconds without drawing, and nothing is seen to scroll into view until it does.
    let nudge = 0;
    await expect(async () => {
      await page.evaluate((by) => {
        document.querySelector("#hiw-track")!.scrollIntoView({ block: "center" });
        scrollBy(0, by);
      }, nudge++ % 2);
      await expect(page.locator(".hiw-line")).toHaveClass(/is-done/, { timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await expect.poll(() => offset(page)).toBeLessThanOrEqual(1);
  });

  test("arrives at the last step within a second, in real time", async ({ page, browserName }) => {
    test.skip(
      browserName === "webkit",
      "WebKit in CI draws only a frame or two during the trip; the test above covers it"
    );
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const trip = await page.evaluate(async () => {
      const rail = document.querySelector<HTMLElement>(".hiw-rail")!;
      const page = document.documentElement;
      let widest = 0;
      const seen: number[] = [];
      const done = new Promise<number>((resolve) => {
        let start = 0;
        rail.addEventListener("transitionrun", () => {
          start = performance.now();
          const watch = () => {
            widest = Math.max(widest, page.scrollWidth - page.clientWidth);
            seen.push(rail.getBoundingClientRect().x);
            if (seen.length < 500) requestAnimationFrame(watch);
          };
          watch();
        });
        rail.addEventListener("transitionend", () => resolve(performance.now() - start));
      });
      document.querySelector("#hiw-track")!.scrollIntoView({ block: "center" });
      return { ms: await done, widest, moved: seen.at(-1)! - seen[0]! };
    });
    expect(trip.moved).toBeGreaterThan(500);
    expect(trip.ms).toBeLessThan(1100); // 900ms plus a frame or two on a busy machine
    expect(trip.widest).toBe(0);
    expect(await offset(page)).toBeLessThanOrEqual(1);
  });

  test("stays centred on the last step at every desktop width", async ({ page }) => {
    await reducedMotion(page, true);
    await page.goto("/");
    for (const width of [1024, 1280, 1440, 1920, 1100]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await offset(page), `${width}px`).toBeLessThanOrEqual(1);
    }
  });
});

test("steps light up when scrolling fast past them", async ({ page }) => {
  await page.goto("/");
  await page.locator(".hiw-step").last().scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 300);
  await expect(page.locator(".hiw-step.is-active")).toHaveCount(4);
});

test("numbers count up and end on the real figure", async ({ page }) => {
  await page.goto("/");
  const numbers = page.locator("[data-count]");
  const final = await numbers.allTextContents();
  await recordCounts(page);
  await numbers.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await expect(numbers).toHaveText(final, { timeout: 500 });
  // The final figures are in the page from the start, so also check that it really counted.
  const seen = await page.evaluate(() => (window as unknown as { counts: string[] }).counts);
  expect(new Set(seen).size).toBeGreaterThan(2);
});
