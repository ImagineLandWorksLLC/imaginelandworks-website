/**
 * Privacy and licensing guardrails. The build-output checks read dist/,
 * so run `npm run build` first; they are skipped when dist/ is missing.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import {
  allowedThirdPartyOrigins,
  infrastructureProviders,
  legalDocuments,
  thirdPartyProviders,
} from "@data/legal";
import { serviceSections } from "@data/serviceSections";
import { ESTIMATE_DISCLAIMER } from "@utils/estimate";
import { effectiveDates, findRegressions } from "../scripts/check-legal-dates.mjs";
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
// owner decision, a privacy-policy update and a consent mechanism first.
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
    expect(hits, "no contractor license is on record").toEqual([]);
  });

  it("publishes the third-party notices file", () => {
    expect(existsSync(join(DIST, "third-party-notices.txt"))).toBe(true);
  });
});

describe("legal page dates", () => {
  it("uses real dates that are not in the future", () => {
    const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10); // time-zone slack
    for (const doc of Object.values(legalDocuments)) {
      if (!("effective" in doc)) continue;
      expect(new Date(doc.effective).toISOString().slice(0, 10), doc.path).toBe(doc.effective);
      expect(doc.effective <= tomorrow, `${doc.path} ${doc.effective}`).toBe(true);
    }
  });

  it("can tell when a branch would replace a newer published page", () => {
    const source = readFileSync(join(ROOT, "src/data/legal.ts"), "utf8");
    expect(Object.keys(effectiveDates(source)).sort()).toEqual(["/accessibility/", "/privacy/", "/terms/"]);
    expect(findRegressions({ "/privacy/": "2026-12-24" }, { "/privacy/": "2026-12-07" })).toHaveLength(1);
    expect(findRegressions({ "/privacy/": "2026-12-24" }, {})).toHaveLength(1);
    expect(findRegressions({ "/privacy/": "2026-12-24" }, { "/privacy/": "2026-12-24" })).toEqual([]);
  });
});

// These look for short markers, not whole sentences, so ordinary edits do not break them.
// They flag changes for review; passing does not mean the site is legally compliant.
describe.skipIf(!hasDist)("build output: legal pages and advertising claims", () => {
  const html = (route: string) => pages.find((p) => p.route === route)?.html ?? "";
  const text = (h: string) =>
    h
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&#39;|&rsquo;|’/g, "'")
      .replace(/\s+/g, " ");

  it("uses the same name for each legal page in its heading and the footer", () => {
    const footer = html("/").slice(html("/").lastIndexOf("<footer"));
    for (const [route, label] of [
      ["/privacy/", "Privacy Policy"],
      ["/terms/", "Terms of Service"],
    ]) {
      expect(text(html(route).match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? "").trim(), route).toBe(label);
      expect(footer).toMatch(new RegExp(`href="${route}"[^>]*>\\s*${label}\\s*<`));
    }
  });

  it("links every table-of-contents entry to a section, numbered in order", () => {
    for (const route of ["/privacy/", "/terms/", "/accessibility/"]) {
      const page = html(route);
      const links = [...page.matchAll(/href="#([^"]+)"[^>]*class="toc-link"|class="toc-link"[^>]*href="#([^"]+)"/g)].map((m) => m[1] ?? m[2]);
      expect(links.length, route).toBeGreaterThan(2);
      for (const id of links) expect(page, `${route}#${id}`).toContain(`id="${id}"`);
      const numbers = [...page.matchAll(/<h2[^>]*>\s*(\d+)\./g)].map((m) => Number(m[1]));
      expect(numbers, route).toEqual(numbers.map((_, i) => i + 1));
    }
  });

  it("keeps the disclosures customers need in the privacy policy and terms", () => {
    for (const re of [/text message/i, /clipboard/i, /marketing/i, /\bSTOP\b/, /unsubscribe/i, /photos/i])
      expect(text(html("/privacy/")), `privacy ${re}`).toMatch(re);
    for (const re of [/does not create a contract/i, /cannot lawfully be excluded/i, /unenforceable/i, /written estimate/i])
      expect(text(html("/terms/")), `terms ${re}`).toMatch(re);
  });

  it("links the privacy policy and terms beside the booking form, and says marketing is optional", () => {
    const notice = html("/book/").match(/<p[^>]*data-collection-notice[\s\S]*?<\/p>/)?.[0] ?? "";
    expect(notice).toContain('href="/privacy/"');
    expect(notice).toContain('href="/terms/"');
    expect(text(notice)).toMatch(/marketing[^.]*optional/i);
  });

  it("shows the estimate disclaimer on every page with a price range", () => {
    const priced = pages.filter((p) => /\$\d[\d,]*\s*(–|&ndash;|&#8211;)\s*\$\d/.test(p.html));
    expect(priced.length).toBeGreaterThan(1);
    for (const p of priced) expect(text(p.html), p.route).toContain(ESTIMATE_DISCLAIMER);
  });

  it("names only photographed services in the gallery title and description", () => {
    const page = html("/gallery/");
    const head = [page.match(/<title>[^<]*/)?.[0], page.match(/<meta name="description"[^>]*>/)?.[0]].join(" ").toLowerCase();
    expect(head).toContain("photos");
    for (const s of serviceSections) {
      const hasPhotos = Boolean(s.galleryPhotos?.length || s.beforeAfterPhotos);
      if (!hasPhotos) expect(head, s.title).not.toContain(s.title.toLowerCase());
    }
  });

  it("makes no unproven or absolute claims (docs/OWNER-DECISIONS.md, items 8 and 13)", () => {
    const claims = [/fully insured/i, /100%\s*client/i, /client satisfaction/i, /projects completed/i, /no hidden fees/i, /what's included/i];
    const hits = pages.flatMap((p) => claims.filter((re) => re.test(text(p.html))).map((re) => `${p.route} ${re}`));
    expect(hits).toEqual([]);
  });
});
