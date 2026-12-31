/** Header scroll state and the count-up numbers (pure logic only; the suite runs without a DOM). */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { countUpText } from "@utils/countUp";
import { nextScrolled } from "@utils/siteNav";

describe("header scroll state", () => {
  it("does not flicker when shrinking the bar moves the page up by its 16px height change", () => {
    for (let y = 0; y <= 120; y++) {
      if (nextScrolled(false, y)) expect(nextScrolled(true, y - 16), `at ${y}px`).toBe(true);
    }
  });

  it("returns to full height at the top", () => {
    expect(nextScrolled(true, 0)).toBe(false);
  });

  it("measures the bar, not the header, so the open menu cannot resize itself", () => {
    const src = readFileSync(resolve(__dirname, "../src/utils/siteNav.ts"), "utf8");
    expect(src).not.toMatch(/header\.offsetHeight|observe\(header\)/);
  });
});

describe("sticky header", () => {
  it("keeps body taller than one screen, so the header is not released while scrolling", () => {
    const src = readFileSync(resolve(__dirname, "../src/layouts/BaseLayout.astro"), "utf8");
    const bodyRules = src.match(/body\s*\{[^}]*\}/g) ?? [];
    expect(bodyRules.join()).toMatch(/min-height: 100%/);
    expect(bodyRules.join()).not.toMatch(/(^|[^-])height: 100%/);
  });
});

describe("service map", () => {
  it("contains Leaflet's high z-indexes, so the map cannot cover the sticky header", () => {
    const src = readFileSync(resolve(__dirname, "../src/components/ServiceAreaMap.astro"), "utf8");
    expect(src).toMatch(/"isolate [^"]*overflow-hidden/);
  });
});

describe("countUpText", () => {
  it("starts at zero, keeps the suffix and ends on the exact original text", () => {
    expect(countUpText("200+", 0)).toBe("0+");
    expect(countUpText("200+", 0.5)).toBe("175+");
    expect(countUpText("200+", 1)).toBe("200+");
    expect(countUpText("100%", 1.4)).toBe("100%");
    expect(countUpText("1,200+", 1)).toBe("1,200+");
  });

  it("leaves text without a number alone", () => {
    expect(countUpText("Local", 0.2)).toBe("Local");
  });
});

describe("mobile action bar", () => {
  it("keeps keyboard focus above the fixed bar (WCAG 2.4.11)", () => {
    const css = readFileSync(resolve(__dirname, "../src/assets/css/app.css"), "utf8");
    const bar = readFileSync(resolve(__dirname, "../src/components/MobileActionBar.astro"), "utf8");
    expect(bar).toMatch(/data-action-bar/);
    expect(css).toMatch(/html:has\(\[data-action-bar\]\)\s*\{\s*scroll-padding-bottom:/);
  });
});
