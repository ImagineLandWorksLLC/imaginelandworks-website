#!/usr/bin/env node
// Fails if a legal page's effective date is older than the one on origin/main, which would mean an
// old branch is about to replace newer published text. CI runs this on pull requests.
//
// Usage: node scripts/check-legal-dates.mjs   (needs origin/main fetched)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const FILE = "src/data/legal.ts";

/** { "/privacy/": "2026-12-24", ... } from the source of legal.ts */
export function effectiveDates(source) {
  const found = source.matchAll(/path:\s*"([^"]+)",\s*effective:\s*"([^"]+)"/g);
  return Object.fromEntries([...found].map(([, path, date]) => [path, date]));
}

/** Messages for every page that is missing or older than its published version. */
export function findRegressions(published, current) {
  return Object.entries(published).flatMap(([path, date]) => {
    if (!current[path]) return [`${path} is published but has no effective date here`];
    return current[path] < date ? [`${path} is dated ${current[path]}, but main has ${date}`] : [];
  });
}

if (import.meta.main) {
  const published = effectiveDates(
    execFileSync("git", ["show", `origin/main:${FILE}`], { encoding: "utf8" })
  );
  if (Object.keys(published).length === 0) throw new Error(`No effective dates found in main's ${FILE}`);
  const problems = findRegressions(published, effectiveDates(readFileSync(FILE, "utf8")));
  if (problems.length) {
    console.error(`Legal pages are older than main. Merge main first.\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
  console.log("Legal page dates are up to date with main.");
}
