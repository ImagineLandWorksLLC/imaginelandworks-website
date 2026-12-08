#!/usr/bin/env node
// Generates public/third-party-notices.txt: license notices for third-party code and fonts
// that are shipped to visitors' browsers. Bundling strips the license comments, and the
// BSD/ISC/OFL licenses require the notices to accompany redistributed copies.
//
// Run after changing client-side dependencies or fonts:  node scripts/generate-third-party-notices.mjs
// tests/compliance.test.ts fails if a listed package's version drifts from the generated file.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Packages whose code or assets end up in the browser (see docs/compliance/ASSET_LICENSES.md).
export const SHIPPED_PACKAGES = [
  { name: "leaflet", why: "Service-area map (bundled JavaScript and CSS)" },
  { name: "maplibre-gl", why: "Vector map rendering (bundled JavaScript, CSS and web worker)" },
  { name: "@maplibre/maplibre-gl-leaflet", why: "Leaflet-MapLibre bridge (bundled JavaScript)" },
  { name: "@fortawesome/free-solid-svg-icons", why: "Icons inlined as SVG" },
];

const FONTS = [
  { name: "Oswald", file: "public/fonts/oswald/Oswald-Bold.ttf", copyright: "Copyright 2016 The Oswald Project Authors (https://github.com/googlefonts/OswaldFont)" },
  { name: "Poppins", file: "public/fonts/poppins/Poppins-Regular.ttf", copyright: "Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins)" },
];

const OFL_URL = "https://openfontlicense.org/open-font-license-official-text/";

function licenseText(pkgDir) {
  const file = fs.readdirSync(pkgDir).find((f) => /^licen[cs]e/i.test(f));
  return file ? fs.readFileSync(path.join(pkgDir, file), "utf8").trim() : null;
}

export function buildNotices() {
  const out = [];
  out.push("THIRD-PARTY NOTICES");
  out.push("imaginelandworks.com uses the following third-party software and fonts. Each is the property of its");
  out.push("respective authors and is used under the license reproduced or referenced below. This file is generated");
  out.push("by scripts/generate-third-party-notices.mjs; do not edit it by hand.");
  out.push("");
  for (const p of SHIPPED_PACKAGES) {
    const dir = path.join(root, "node_modules", p.name);
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
    const license = typeof pkg.license === "string" ? pkg.license : pkg.license?.type ?? "UNKNOWN";
    out.push("=".repeat(78));
    out.push(`${p.name} ${pkg.version}  (${license})`);
    out.push(`Used for: ${p.why}`);
    const repo = typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url;
    if (repo) out.push(`Source: ${repo.replace(/^git\+/, "")}`);
    out.push("-".repeat(78));
    out.push(licenseText(dir) ?? `License file not found in package; declared license: ${license}`);
    out.push("");
  }
  for (const f of FONTS) {
    out.push("=".repeat(78));
    out.push(`${f.name} font (SIL Open Font License, Version 1.1)`);
    out.push(f.copyright);
    out.push(`This Font Software is licensed under the SIL Open Font License, Version 1.1. Full text: ${OFL_URL}`);
    out.push("");
  }
  return out.join("\n") + "\n";
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(root, "scripts/generate-third-party-notices.mjs")) {
  const target = path.join(root, "public", "third-party-notices.txt");
  fs.writeFileSync(target, buildNotices());
  console.log(`Wrote ${path.relative(root, target)}`);
}
