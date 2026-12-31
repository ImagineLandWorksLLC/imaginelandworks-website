/**
 * Build-output checks. These read the static site in dist/, so run `npm run build`
 * first. When dist/ is missing the suite is skipped (CI builds before testing).
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { contact, googleBusiness } from "@data/contact";
import { projects } from "@data/projects";
import { resources } from "./helpers/resources";
import { serviceSections } from "@data/serviceSections";
import { SITE_URL } from "@utils/schema";
import { getPublishedResources } from "@utils/resources";

const DIST = join(process.cwd(), "dist");
const hasDist = existsSync(DIST);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const pages = hasDist
  ? walk(DIST)
      .filter((f) => f.endsWith(".html"))
      .map((f) => ({ route: "/" + relative(DIST, f).split(sep).join("/").replace(/index\.html$/, ""), html: readFileSync(f, "utf8") }))
  : [];
const page = (route: string) => pages.find((p) => p.route === route)?.html ?? "";
const content = pages.filter((p) => !/^\/(404|500)(\.html|\/)/.test(p.route));

describe.skipIf(!hasDist)("build output", () => {
  it("builds the new routes", () => {
    for (const route of ["/plan-your-project/", "/maintenance-plans/", "/gallery/", "/resources/", "/book/"]) {
      expect(page(route), route).not.toBe("");
    }
  });

  it("keeps every service and resource URL", () => {
    for (const s of serviceSections) expect(page(`/services/${s.anchor}/`), s.anchor).not.toBe("");
    for (const r of resources.filter((r) => !r.draft)) expect(page(`/resources/${r.slug}/`), r.slug).not.toBe("");
  });

  it("share images exist, are large enough, and are the size the page says", async () => {
    for (const p of content) {
      const og = (name: string) => p.html.match(new RegExp(`property="og:image${name}" content="([^"]+)"`))?.[1];
      const file = join(DIST, new URL(og("")!).pathname);
      const { width, height } = await sharp(file).metadata();
      expect([String(width), String(height)], `${p.route} ${file}`).toEqual([og(":width"), og(":height")]);
      expect(width, p.route).toBeGreaterThanOrEqual(1100);
      expect(width! / height!, p.route).toBeCloseTo(1200 / 630, 1);
    }
  });

  it("never publishes drafts or unpublished projects", () => {
    for (const r of resources.filter((r) => r.draft)) expect(page(`/resources/${r.slug}/`)).toBe("");
    for (const p of projects.filter((p) => !p.published)) expect(page(`/projects/${p.slug}/`)).toBe("");
  });

  it("never shows a $0 placeholder estimate", () => {
    for (const p of pages) expect(p.html, p.route).not.toMatch(/\$0\s*(–|&ndash;|&#8211;|-)\s*\$0/);
  });

  it("shows owner-approved dollar figures only", () => {
    const home = page("/");
    expect(home).toContain("Get a Ballpark Price");
    // land clearing is the default calculator selection: $4,500 x 1 acre
    expect(home).toContain("$4,500–$8,000");
    // the old, unverified service-page ranges are gone
    for (const slug of ["land-clearing", "excavation", "demolition"]) {
      expect(page(`/services/${slug}/`), slug).not.toMatch(/\$1,500–\$4,000|\$3,000–\$12,000|\$6,000–\$18,000/);
    }
  });

  it("keeps a usable external Jobber link on /book/ and the quote form container", () => {
    const book = page("/book/");
    expect(book).toContain(contact.jobber.workRequestUrl);
    expect(book).toContain(`id="${contact.jobber.clienthubId}"`);
    expect((book.match(/<div[^>]*data-jobber-form/g) ?? []).length).toBe(1);
  });

  it("excludes error pages from the sitemap and includes the new pages", () => {
    const files = walk(DIST).filter((f) => /sitemap.*\.xml$/.test(f));
    const xml = files.map((f) => readFileSync(f, "utf8")).join("\n");
    expect(xml).not.toMatch(/imaginelandworks\.com\/(404|500)/);
    expect(xml, "noindex legal pages").not.toMatch(/imaginelandworks\.com\/(privacy|terms)\//);
    expect(xml).toContain("/plan-your-project/");
    expect(xml).toContain("/maintenance-plans/");
  });

  it("gives every content page one h1, a canonical link, and a description", () => {
    for (const p of content) {
      expect((p.html.match(/<h1[\s>]/g) ?? []).length, `${p.route} h1`).toBe(1);
      expect(p.html, `${p.route} canonical`).toMatch(/<link rel="canonical"/);
      expect(p.html, `${p.route} description`).toMatch(/<meta name="description" content="[^"]{20,}/);
    }
  });

  it("gives every image alt text", () => {
    for (const p of content) {
      const imgs = p.html.match(/<img\b[^>]*>/g) ?? [];
      for (const img of imgs) expect(img, p.route).toMatch(/\salt=/);
    }
  });

  it("uses trailing slashes on internal links", () => {
    for (const p of content) {
      const hrefs = [...p.html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]);
      for (const h of hrefs) {
        if (/\.[a-z0-9]+$/i.test(h) || h.startsWith("//")) continue;
        expect(h.endsWith("/"), `${p.route} -> ${h}`).toBe(true);
      }
    }
  });

  it("does not list unserved cities in structured data", () => {
    expect(page("/book/")).not.toContain("Kissimmee, FL");
    expect(page("/")).not.toMatch(/"name":"Kissimmee"/);
  });

  it("publishes the home page LocalBusiness and FAQPage structured data", () => {
    const ld = [...page("/").matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const types = ld.map((s) => [s["@type"]].flat()).flat();
    expect(types).toContain("LocalBusiness");
    expect(types).toContain("FAQPage");
  });

  it("describes a service-area business without review markup or a street address", () => {
    for (const p of content) {
      expect(p.html, p.route).not.toContain('"aggregateRating"');
      expect(p.html, p.route).not.toContain('"streetAddress"');
    }
  });

  it("uses one E.164 format for every phone link", () => {
    for (const p of pages) {
      for (const [, href] of p.html.matchAll(/href="(tel:[^"]*)"/g)) expect(href, p.route).toBe(contact.phone.tel);
    }
  });

  it("shows the mobile call/estimate bar on regular pages but not on /book/", () => {
    for (const route of ["/", "/services/land-clearing/", "/service-area/lakeland/", "/contact/"]) {
      expect(page(route), route).toContain('aria-label="Quick contact"');
    }
    expect(page("/book/")).not.toContain('aria-label="Quick contact"');
  });

  it("makes every main estimate button orange, and nothing else", () => {
    for (const p of pages) {
      for (const [tag] of p.html.matchAll(/<a\b[^>]*\bclass="[^"]*\bbtn\b[^>]*>/g)) {
        const main = /\shref="\/book\/"/.test(tag) && !/btn-outline|btn-ghost/.test(tag);
        expect(/\bbtn-brand\b/.test(tag), `${p.route} ${tag}`).toBe(main);
      }
    }
  });

  it("does not link the 2 MB source favicon", () => {
    expect(page("/")).not.toContain('href="/favicon.svg"');
  });

  it("adds breadcrumb structured data to top-level pages", () => {
    for (const route of ["/about/", "/book/", "/contact/", "/services/"]) {
      expect(page(route), route).toContain('"@type":"BreadcrumbList"');
    }
  });

  it("omits a canonical link on error pages", () => {
    for (const route of ["/404.html", "/404/", "/500.html", "/500/"]) {
      const html = page(route);
      if (html) expect(html, route).not.toMatch(/<link rel="canonical"/);
    }
  });

  it("keeps indexable titles and descriptions within search-result limits", () => {
    const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    for (const p of content) {
      if (/<meta name="robots" content="noindex/.test(p.html)) continue;
      const title = decode(p.html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
      const description = decode(p.html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");
      expect(title.length, `${p.route} title "${title}"`).toBeLessThanOrEqual(60);
      expect(description.length, `${p.route} description`).toBeGreaterThanOrEqual(120);
      expect(description.length, `${p.route} description`).toBeLessThanOrEqual(160);
    }
  });

  it("states the estimate disclaimer next to the calculator", () => {
    expect(page("/")).toContain("not a quote");
  });

  it("keeps the spaces around inline links and bold text", () => {
    const text = (page: string) =>
      readFileSync(join(DIST, page), "utf8").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    expect(text("services/lawn-care/index.html")).toContain("See our lawn maintenance plans.");
    expect(text("index.html")).toMatch(/Not sure what you need\? Plan your project and see/);
  });

  it("gives every indexable page its own title", () => {
    const titles = pages
      .filter((p) => !/name="robots"[^>]*noindex/.test(p.html))
      .map((p) => p.html.match(/<title>([^<]*)/)?.[1]);
    expect(titles.filter((t, i) => titles.indexOf(t) !== i)).toEqual([]);
  });

  it("links the planner and maintenance pages from the footer", () => {
    const home = page("/");
    expect(home).toContain('href="/plan-your-project/"');
    expect(home).toContain('href="/maintenance-plans/"');
  });
  it("resolves every internal link and image to a built file", () => {
    const exists = (path: string) => {
      const clean = decodeURI(path.split(/[?#]/)[0]!);
      return existsSync(join(DIST, clean.endsWith("/") ? clean + "index.html" : clean));
    };
    for (const p of pages) {
      // Script bodies can hold URL templates (e.g. the ZIP checker's `/service-area/${slug}/`), not links.
      const markup = p.html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
      const refs = [
        ...[...markup.matchAll(/\s(?:href|src)="(\/(?!\/)[^"]*)"/g)].map((m) => m[1]!),
        ...[...markup.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) => m[1]!.split(",").map((c) => c.trim().split(/\s+/)[0]!)),
      ].filter((r) => r.startsWith("/") && !r.startsWith("//"));
      for (const ref of new Set(refs)) expect(exists(ref), `${p.route} -> ${ref}`).toBe(true);
    }
  });

  it("lists only built, self-canonical pages in the sitemap", () => {
    const xml = readFileSync(join(DIST, "sitemap-0.xml"), "utf8");
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
    expect(locs.length).toBeGreaterThan(20);
    for (const loc of locs) {
      const route = loc.replace(SITE_URL, "");
      const html = page(route);
      expect(html, `${loc} is built`).not.toBe("");
      expect(html, `${loc} canonical`).toContain(`<link rel="canonical" href="${loc}"`);
      expect(html, `${loc} indexable`).not.toMatch(/<meta name="robots" content="noindex/);
    }
    expect(readFileSync(join(DIST, "robots.txt"), "utf8")).toContain(`Sitemap: ${SITE_URL}/sitemap-index.xml`);
  });

  it("gives sitemap dates only as real, past dates, and articles their printed date", () => {
    const xml = readFileSync(join(DIST, "sitemap-0.xml"), "utf8");
    const dates = new Map(
      [...xml.matchAll(/<loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => [m[1]!.replace(SITE_URL, ""), m[2]]),
    );
    for (const [route, date] of dates) {
      if (date) expect(Date.parse(date), `${route} ${date}`).toBeLessThanOrEqual(Date.now() + 864e5);
    }
    for (const r of getPublishedResources(resources)) {
      expect(dates.get(`/resources/${r.slug}/`)?.slice(0, 10), r.slug).toBe(r.updatedDate ?? r.publishDate);
    }
  });

  it("gives every service video complete VideoObject data and a file that exists", () => {
    const html = page("/services/tree-work/");
    const videos = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
      .map((m) => JSON.parse(m[1]!))
      .filter((s) => s["@type"] === "VideoObject");
    expect(videos).toHaveLength((html.match(/<video/g) ?? []).length);
    for (const v of videos) {
      for (const key of ["name", "description", "uploadDate", "duration"]) expect(v[key], key).toBeTruthy();
      for (const url of [v.contentUrl, v.thumbnailUrl]) expect(existsSync(join(DIST, url.replace(SITE_URL, ""))), url).toBe(true);
    }
  });

  it("links land clearing readers to the cost and permit articles", () => {
    const html = page("/services/land-clearing/");
    expect(html).toContain('href="/resources/land-clearing-cost-florida/"');
    expect(html).toContain('href="/resources/land-clearing-permits-florida/"');
  });

  it("points every indexable page's canonical at its own trailing-slash URL", () => {
    for (const p of content) {
      if (/<meta name="robots" content="noindex/.test(p.html)) continue;
      expect(p.html, p.route).toContain(`<link rel="canonical" href="${SITE_URL}${p.route}"`);
    }
  });

  it("emits structured data that parses and declares its schema.org type", () => {
    for (const p of pages) {
      for (const [, json] of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        const data = JSON.parse(json!) as Record<string, unknown>;
        expect(data["@context"], p.route).toBe("https://schema.org");
        expect(data["@type"] ?? data["@graph"], p.route).toBeTruthy();
      }
    }
  });

  it("keeps unpublished article drafts out of every built file", () => {
    const drafts = resources.filter((r) => r.draft).map((r) => r.slug);
    expect(drafts.length).toBeGreaterThan(0);
    const textFiles = walk(DIST).filter((f) => /\.(html|xml|json|txt|md|js)$/.test(f));
    for (const f of textFiles) {
      const text = readFileSync(f, "utf8");
      for (const slug of drafts) expect(text.includes(slug), `${relative(DIST, f)} mentions draft ${slug}`).toBe(false);
    }
  });

  it("sends every Google link to the one verified Business Profile URL", () => {
    for (const p of pages) {
      expect(p.html, p.route).not.toMatch(/landwork\b/i);
      for (const [, href] of p.html.matchAll(/href="(https:\/\/(?:www\.)?(?:google\.com|share\.google|g\.page|maps\.app\.goo\.gl)[^"]*)"/g)) {
        expect(href, p.route).toBe(googleBusiness.profileUrl);
      }
    }
  });

  it("shows reviews before the calculator on the home page and one after the form on /book/", () => {
    const home = page("/");
    expect(home.indexOf("What Customers Say")).toBeGreaterThan(0);
    expect(home.indexOf("What Customers Say")).toBeLessThan(home.indexOf("data-estimate-calculator"));
    const book = page("/book/");
    expect(book.match(/<blockquote/g)).toHaveLength(1);
    expect(book.indexOf("<blockquote")).toBeGreaterThan(book.indexOf('id="request-form"'));
  });

  it("offers the new-tab form link and a phone link on /book/ even when the form fails", () => {
    const book = page("/book/");
    const alternatives = book.match(/data-booking-alternatives[\s\S]*?<\/p>/)?.[0] ?? "";
    expect(alternatives).toContain(contact.jobber.workRequestUrl);
    expect(alternatives).toContain(`href="${contact.phone.tel}"`);
    const fallback = book.match(/data-jobber-fallback[\s\S]*?<\/div>\s*<\/div>/)?.[0] ?? "";
    expect(fallback).toContain(contact.jobber.workRequestUrl);
    expect(fallback).toContain(`href="${contact.phone.tel}"`);
    expect(fallback).toContain(`href="sms:${contact.phone.tel.replace(/^tel:/, "")}"`);
  });

  it("labels every phone, text and email link outside the legal pages for tracking", () => {
    for (const p of pages) {
      const main = /^\/(privacy|terms|accessibility)\//.test(p.route) ? "" : p.html;
      for (const [tag, scheme] of main.matchAll(/<a\b[^>]*href="(tel|sms|mailto):[^>]*>/g)) {
        if (/data-jobber|data-booking/.test(tag)) continue;
        const type = { tel: "call", sms: "text", mailto: "email" }[scheme!];
        expect(tag, p.route).toContain(`data-cta="${type}"`);
      }
    }
  });

  it("never shows placeholder or coming-soon tiles", () => {
    for (const p of pages) {
      expect(p.html, p.route).not.toMatch(/Image Placeholder|Coming soon|Insert [^<]{0,40}image here/i);
    }
  });

  it("sends service-area links to the service-area pages, not the booking form", () => {
    for (const p of pages) {
      for (const [, href, label] of p.html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
        const text = label.replace(/<[^>]+>/g, " ");
        if (/service area|areas we serve|serve your area/i.test(text)) expect(href, `${p.route}: ${text.trim()}`).not.toMatch(/^\/book\//);
      }
    }
  });

  it("builds every text-us link from the one business number, with no body in the markup", () => {
    const number = contact.phone.tel.replace(/^tel:/, "");
    for (const p of pages) {
      for (const [, href] of p.html.matchAll(/href="(sms:[^"]*)"/g)) expect(href, p.route).toBe(`sms:${number}`);
    }
  });
});
