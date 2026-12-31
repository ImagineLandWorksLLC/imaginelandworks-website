/**
 * Colour-contrast guard for the brand tokens in src/assets/css/app.css.
 *
 * Reads the DaisyUI theme block and the @theme block, then checks every text pair the
 * components actually use against WCAG 2.2 AA: 4.5:1 for normal text, 3:1 for icons,
 * focus rings and other non-text marks. Change a token and this test tells you whether
 * the new value still works on every surface it appears on.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(__dirname, "../src/assets/css/app.css"), "utf8");

function token(name: string): string {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
  if (!m) throw new Error(`token --${name} not found as a 6-digit hex in app.css`);
  return m[1];
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const light = ["color-base-100", "color-base-200", "color-base-300"];
const TEXT = 4.5;
const NON_TEXT = 3;

// [foreground, background, minimum, why]
const pairs: [string, string, number, string][] = [
  // Body and brand text on every light surface
  ...light.flatMap((bg): [string, string, number, string][] => [
    ["color-base-content", bg, TEXT, "body text"],
    ["color-primary", bg, TEXT, "headings in forest green"],
    ["color-accent-text", bg, TEXT, "brown text and icons on light surfaces"],
    ["color-error", bg, TEXT, "form errors"],
    ["color-primary", bg, NON_TEXT, "focus ring on light surfaces"],
  ]),
  // Leaf green text is used on white and light grey only, never on base-300 (4.18:1)
  ["color-secondary", "color-base-100", TEXT, "eyebrows and links in leaf green"],
  ["color-secondary", "color-base-200", TEXT, "eyebrows and links in leaf green"],
  // Buttons and filled surfaces
  ["color-accent-content", "color-accent", TEXT, "text on brown"],
  ["color-primary-content", "color-accent-strong", TEXT, "text and focus ring on the brown estimate band"],
  ["color-primary-content", "color-primary", TEXT, "text on forest bands"],
  ["color-accent-content", "color-brand-orange", TEXT, "estimate button label"],
  ["color-accent-content", "color-brand-orange-hover", TEXT, "estimate button label on hover"],
  ...light.map((bg): [string, string, number, string] => ["color-brand-orange-edge", bg, NON_TEXT, "edge of the estimate button on light surfaces"]),
  ["color-brand-orange", "color-primary", NON_TEXT, "estimate button on forest"],
  ["color-accent-content", "color-accent-strong", NON_TEXT, "edge of the estimate button on the brown band"],
  ["color-secondary-content", "color-secondary", TEXT, "text on leaf green buttons"],
  ["color-error-content", "color-error", TEXT, "error badge"],
  ["color-info-content", "color-info", TEXT, "info badge"],
  ["color-success-content", "color-success", TEXT, "success badge"],
  ["color-warning-content", "color-warning", TEXT, "warning badge"],
  // Accents on the dark forest band (footer, featured testimonials, CTA band, heroes)
  ["color-secondary-on-dark", "color-primary", TEXT, "eyebrows and footer headings on forest"],
  ["color-accent", "color-primary", NON_TEXT, "rules and focus ring on forest"],
  ["color-accent-on-dark", "color-primary", TEXT, "stars and icons on forest cards"],
];

describe("brand token contrast (WCAG 2.2 AA)", () => {
  it.each(pairs)("%s on %s ≥ %s (%s)", (fg, bg, min) => {
    const ratio = contrast(token(fg), token(bg));
    expect(
      ratio,
      `${fg} ${token(fg)} on ${bg} ${token(bg)} is ${ratio.toFixed(2)}:1`
    ).toBeGreaterThanOrEqual(min);
  });

  it("keeps orange out of the accent role and does not reintroduce the off-brand teal", () => {
    expect(css).not.toMatch(/--color-accent[\w-]*:\s*#(EC7827|DC6E22|9A4A0E)/i);
    expect(css).not.toMatch(/#2a7a99/i);
  });
});
