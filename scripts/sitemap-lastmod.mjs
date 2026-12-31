// "Last updated" dates for the sitemap, read from git history (used by astro.config.mjs).
//
// Search engines only trust these dates when they are accurate, so a page gets one only when it can
// be worked out: articles use the date printed on the page, and other pages use the last commit that
// changed their own content or page template. A shallow clone (GitHub Actions) has no usable history, so there the
// dates are left out rather than guessed.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 20_000 }).trim();

/** Files that hold the content of each one-off page. */
const PAGE_SOURCES = {
  "/": ["src/pages/index.astro", "src/data/services.ts", "src/data/faqs.ts", "src/data/estimator.ts", "src/data/reviews.ts", "src/components/WorkPreview.astro"],
  "/about/": ["src/pages/about.mdx", "src/components/AboutPage.astro", "src/data/equipment.ts", "src/data/processSteps.ts"],
  "/accessibility/": ["src/pages/accessibility.mdx"],
  "/book/": ["src/pages/book.astro"],
  "/contact/": ["src/pages/contact.mdx", "src/components/ContactPage.astro", "src/data/contact.ts"],
  "/gallery/": ["src/pages/gallery.astro", "src/assets/images/services", "src/assets/videos"],
  "/maintenance-plans/": ["src/pages/maintenance-plans.astro"],
  "/plan-your-project/": ["src/pages/plan-your-project.astro"],
  "/resources/": ["src/pages/resources/index.astro", "src/data/resources.ts"],
  "/service-area/": ["src/pages/service-area/index.astro", "src/data/serviceArea.ts"],
  "/services/": ["src/pages/services/index.mdx", "src/data/services.ts"],
};

const lastCommit = (...paths) => git("--literal-pathspecs", "log", "-1", "--format=%cs", "--", ...paths);

/** Last commit that touched one entry (from its key line to the closing brace) of a data file. */
const lastEntryCommit = (file, key, slug) =>
  git("log", "-1", "-s", "--format=%cs", "-L", `/${key}: "${slug}"/,/^  },/:${file}`);

function articleDate(slug) {
  const source = readFileSync("src/data/resources.ts", "utf8");
  const start = source.indexOf(`slug: "${slug}"`);
  if (start < 0) return "";
  const entry = source.slice(start, source.indexOf("\n  },", start));
  return (entry.match(/updatedDate: "([\d-]+)"/) ?? entry.match(/publishDate: "([\d-]+)"/))?.[1] ?? "";
}

function lookUp(path) {
  const [, section, slug] = path.split("/");
  if (section === "resources" && slug) return articleDate(slug);
  if (git("rev-parse", "--is-shallow-repository") !== "false") return "";
  if (section === "services" && slug) {
    const dates = [
      lastEntryCommit("src/data/serviceSections.ts", "anchor", slug),
      lastCommit("src/pages/services/[slug].astro", `src/assets/images/services/${slug}`, `src/assets/videos/${slug}`),
    ];
    return dates.sort().at(-1);
  }
  if (section === "service-area" && slug) {
    const dates = [
      lastEntryCommit("src/data/serviceArea.ts", "slug", slug),
      lastCommit("src/pages/service-area/[city].astro", "src/utils/cityPage.ts"),
    ];
    return dates.sort().at(-1);
  }
  return PAGE_SOURCES[path] ? lastCommit(...PAGE_SOURCES[path]) : "";
}

/** ISO date (yyyy-mm-dd) a page's content last changed, or undefined when it isn't known. */
export function lastModified(url) {
  try {
    return lookUp(new URL(url).pathname) || undefined;
  } catch {
    return undefined;
  }
}
