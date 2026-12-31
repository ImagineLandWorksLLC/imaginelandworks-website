// Builds the default link-preview image (src/assets/images/og-default.png, 1200x630) from Seth's
// photo and the site's own logo lockup. Run: node scripts/generate-share-image.mjs
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const at = (p) => new URL(`../${p}`, import.meta.url);
const data = (p, type) => `data:${type};base64,${readFileSync(at(p)).toString("base64")}`;
const oswald = data("public/fonts/oswald/Oswald-Bold.woff2", "font/woff2");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
  @font-face { font-family: Oswald; font-weight: 700; src: url(${oswald}); }
  body { margin: 0; width: 1200px; height: 630px; display: flex; flex-direction: column; font: 700 34px Oswald; }
  .photo { flex: 1; min-height: 0; width: 100%; object-fit: cover; object-position: 50% 42%; }
  .band { display: flex; align-items: center; justify-content: space-between; height: 130px; padding: 0 48px; background: #fff; color: #1f3d2b; }
  .logo { display: flex; flex-direction: column; }
  .logo img { height: 52px; }
  .logo span { margin-top: 8px; padding-left: 0.42em; text-align: center; font-size: 22px; line-height: 1; letter-spacing: 0.42em; color: #1f1f1f; }
</style>
<img class="photo" src="${data("src/assets/images/owner-photo.png", "image/png")}">
<div class="band">
  <div class="logo"><img src="${data("src/assets/images/original-brand-only.png", "image/png")}"><span>LAND WORKS</span></div>
  <div>Land Clearing &amp; Excavation in Lakeland, FL</div>
</div>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: at("src/assets/images/og-default.png").pathname });
await browser.close();
