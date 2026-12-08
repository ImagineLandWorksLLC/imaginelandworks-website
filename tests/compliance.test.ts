/**
 * Privacy and licensing guardrails (see docs/compliance/). The build-output checks read dist/,
 * so run `npm run build` first; they are skipped when dist/ is missing.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import {
  allowedThirdPartyOrigins,
  infrastructureProviders,
  thirdPartyProviders,
} from "@data/legal";
import { buildNotices } from "../scripts/generate-third-party-notices.mjs";

const ROOT = process.cwd();
const DIST = join(ROOT, "dist");
const hasDist = existsSync(DIST);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = hasDist ? walk(DIST) : [];
const pages = files
  .filter((f) => f.endsWith(".html"))
  .map((f) => ({
    route:
      "/" +
      relative(DIST, f)
        .split(sep)
        .join("/")
        .replace(/index\.html$/, ""),
    html: readFileSync(f, "utf8"),
  }));
const assets = files
  .filter((f) => /\.(js|mjs|css)$/.test(f))
  .map((f) => ({ file: f, text: readFileSync(f, "utf8") }));

// Third-party analytics, advertising and session-replay signatures. Adding any of these needs an
// owner decision, a privacy-policy update and a consent mechanism first (docs/compliance/COOKIE_INVENTORY.md).
const TRACKERS = [
  /googletagmanager\.com/,
  /google-analytics\.com/,
  /\bgtag\(/,
  /doubleclick\.net/,
  /connect\.facebook\.net/,
  /\bfbq\(/,
  /static\.hotjar\.com/,
  /clarity\.ms/,
  /static\.cloudflareinsights\.com\/beacon/,
  /maps\.google\.com\/maps\?[^"']*output=embed/,
];

/** Origins of resources the page itself loads: scripts, stylesheets, frames, images, media. */
function loadedOrigins(html: string): string[] {
  const out: string[] = [];
  const re =
    /<(script|iframe|img|source|video|audio|embed)\b[^>]*?\ssrc=["'](https?:\/\/[^"']+)["']|<link\b[^>]*?\srel=["'](?:stylesheet|preload|modulepreload|preconnect|dns-prefetch)["'][^>]*?\shref=["'](https?:\/\/[^"']+)["']/gi;
  for (const m of html.matchAll(re)) out.push(new URL(m[2] ?? m[3]).origin);
  return out;
}

describe("third-party notices", () => {
  it("public/third-party-notices.txt matches the installed package versions", () => {
    const file = readFileSync(join(ROOT, "public", "third-party-notices.txt"), "utf8");
    expect(file, "regenerate with: node scripts/generate-third-party-notices.mjs").toBe(
      buildNotices()
    );
  });
});

describe("third-party provider registry", () => {
  it("lists each origin once", () => {
    const all = thirdPartyProviders.flatMap((p) => p.origins);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe.skipIf(!hasDist)("build output: privacy guardrails", () => {
  it("loads no third-party origin that is missing from the provider registry", () => {
    const self = "https://imaginelandworks.com";
    const unknown = new Map<string, string>();
    for (const { route, html } of pages) {
      for (const origin of loadedOrigins(html)) {
        if (origin !== self && !allowedThirdPartyOrigins.has(origin)) unknown.set(origin, route);
      }
    }
    expect(
      Object.fromEntries(unknown),
      "add the provider to src/data/legal.ts, the privacy policy and the CSP"
    ).toEqual({});
  });

  it("ships no analytics, advertising or embedded-map tracker code", () => {
    const hits: string[] = [];
    for (const { route, html } of pages)
      for (const re of TRACKERS) if (re.test(html)) hits.push(`${route}: ${re}`);
    for (const { file, text } of assets)
      for (const re of TRACKERS) if (re.test(text)) hits.push(`${relative(DIST, file)}: ${re}`);
    expect(hits).toEqual([]);
  });

  it("links the privacy policy, terms, accessibility statement and notices from every page footer", () => {
    for (const { route, html } of pages) {
      for (const href of [
        'href="/privacy/"',
        'href="/accessibility/"',
        'href="/terms/"',
        'href="/third-party-notices.txt"',
      ]) {
        expect(html, `${route} ${href}`).toContain(href);
      }
    }
  });

  it("shows a collection notice wherever the Jobber form is embedded", () => {
    const withForm = pages.filter((p) => p.html.includes("data-jobber-form"));
    expect(withForm.length).toBeGreaterThan(0);
    for (const { route, html } of withForm) expect(html, route).toContain("data-collection-notice");
  });

  it("names every provider in the registry in the privacy policy", () => {
    const privacy = pages.find((p) => p.route === "/privacy/")?.html ?? "";
    expect(privacy).not.toBe("");
    const names = [...thirdPartyProviders.map((p) => p.name), ...infrastructureProviders];
    const missing = names.filter((n) => !privacy.includes(n));
    expect(missing, "disclose new providers in src/pages/privacy.mdx").toEqual([]);
  });

  it("does not claim the site has no tracking or analytics", () => {
    for (const route of ["/privacy/", "/terms/"]) {
      const html = pages.find((p) => p.route === route)?.html ?? "";
      expect(html, route).not.toMatch(
        /No Cookies or Tracking|do not collect data automatically|only third-party service provider/i
      );
    }
  });

  it("makes no licensing claims (ADV-01: no contractor license is on record)", () => {
    // Florida requires a contractor's license number in all advertising (Fla. Stat. §489.119(5)(b)).
    // Until the owner supplies one, the site may say "insured" but not "licensed".
    // Strip scripts and styles first so third-party code and license comments don't count.
    const visible = (html: string) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "");
    const hits = pages.filter((p) => /\blicensed\b/i.test(visible(p.html))).map((p) => p.route);
    expect(hits, "see docs/compliance/AUDIT_REPORT.md ADV-01").toEqual([]);
  });

  it("publishes the third-party notices file", () => {
    expect(existsSync(join(DIST, "third-party-notices.txt"))).toBe(true);
  });
});
