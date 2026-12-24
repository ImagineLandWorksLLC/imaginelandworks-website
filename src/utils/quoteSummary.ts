/**
 * Quote handoff. The estimate calculator, project planner, and maintenance page
 * build a plain-text project summary, keep it in sessionStorage, and /book/ shows
 * it with a Copy button above the Jobber form.
 *
 * Privacy: the summary only ever contains project details the visitor chose to
 * enter. It is never put in a page URL or an HTTP request, never sent to analytics,
 * and has no name/phone/email fields. Free-text notes are length-limited.
 *
 * One exception, on the visitor's own action: "Text this to us" (src/utils/textHandoff.ts)
 * builds an `sms:` link with the summary as the message body at the moment of the click
 * and hands it to the visitor's own messaging app. That link never touches our server,
 * is never written into the page, and the visitor still has to press send.
 */

export const QUOTE_SUMMARY_KEY = "ilw:quote-summary";
const MAX_NOTES = 300;

export interface QuoteSummaryData {
  source: "estimate-calculator" | "project-planner" | "maintenance-plans";
  services: string[];
  propertyType?: string;
  outcome?: string;
  acreage?: string;
  vegetation?: string;
  terrain?: string;
  access?: string;
  haulDebris?: boolean;
  zip?: string;
  notes?: string;
  /** Preliminary range text such as "$4,500–$8,000". Omit for custom estimates. */
  estimateRange?: string;
}

const SOURCE_LABEL: Record<QuoteSummaryData["source"], string> = {
  "estimate-calculator": "website estimate calculator",
  "project-planner": "website project planner",
  "maintenance-plans": "website maintenance page",
};

export function buildQuoteSummary(data: QuoteSummaryData): string {
  const lines: string[] = [`Project summary (from the ${SOURCE_LABEL[data.source]})`];
  const add = (label: string, value: string | undefined) => {
    if (value && value.trim()) lines.push(`${label}: ${value.trim()}`);
  };

  add("Services of interest", data.services.join(", "));
  add("Property type", data.propertyType);
  add("Goal", data.outcome);
  add("Approximate size", data.acreage);
  add("Vegetation", data.vegetation);
  add("Terrain", data.terrain);
  add("Access", data.access);
  if (data.haulDebris !== undefined) add("Debris hauling", data.haulDebris ? "Needed" : "Not needed");
  add("ZIP code", data.zip);
  add("Notes", data.notes ? data.notes.replace(/\s+/g, " ").slice(0, MAX_NOTES) : undefined);
  if (data.estimateRange) {
    add("Preliminary planning range", `${data.estimateRange} (not a quote)`);
  }
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Text-message handoff
// ---------------------------------------------------------------------------

/** Opening line of the text message, so the owner knows what it is at a glance. */
export const TEXT_GREETING = "Hi Imagine Land Works! I'd like a free estimate.";
export const TEXT_MORE = "(More details when we talk.)";
/**
 * Default cap on the message body. Keeps the sms: link comfortably short for every
 * phone handler, and the message readable as a single text thread.
 */
export const TEXT_MAX_CHARS = 700;

/**
 * Layout of the text message: groups separated by a blank line, each line a summary label
 * and the shorter label used in the text.
 */
const TEXT_GROUPS: [summaryLabel: string, textLabel: string][][] = [
  [
    ["Services of interest", "Service"],
    ["Approximate size", "Size"],
    ["ZIP code", "ZIP"],
    ["Property type", "Property"],
    ["Goal", "Goal"],
  ],
  [
    ["Vegetation", "Vegetation"],
    ["Terrain", "Terrain"],
    ["Access", "Access"],
    ["Debris hauling", "Debris hauling"],
  ],
  [["Notes", "Notes"]],
  [["Preliminary planning range", "Online estimate"]],
];

/** Lines dropped first when the message is too long, in this order (Notes is shortened before it is dropped). */
const DROP_ORDER = ["Access", "Terrain", "Vegetation", "Debris hauling", "Goal", "Property type"];
/** Shortest notes worth keeping once cut. */
const MIN_NOTES = 40;

/** Plain ASCII punctuation: one curly quote or long dash more than doubles the number of SMS parts. */
const plain = (text: string) =>
  text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...");

/**
 * Turn a project summary (as built by buildQuoteSummary, or as stored for /book/) into
 * a clean text message no longer than maxChars:
 *
 *   Hi Imagine Land Works! I'd like a free estimate.
 *
 *   Service: Land Clearing
 *   Size: 2 acres
 *   ZIP: 33811
 *
 *   Online estimate: $9,000-$16,000 (not a quote)
 *
 * Notes are shortened first, then the lowest-priority details are dropped; the service,
 * size, ZIP and range are kept.
 */
export function fitSummaryForText(summary: string, maxChars: number = TEXT_MAX_CHARS): string {
  const known = new Set(TEXT_GROUPS.flat().map(([label]) => label));
  const fields = new Map<string, string>();
  for (const line of summary.split("\n")) {
    const at = line.indexOf(": ");
    const label = line.slice(0, Math.max(0, at));
    if (known.has(label)) fields.set(label, plain(line.slice(at + 2).trim()));
  }

  const compose = (cut: boolean) => {
    const groups = TEXT_GROUPS.map((group) =>
      group
        .filter(([label]) => fields.get(label))
        .map(([label, short]) => {
          const value = fields.get(label)!;
          return `${label === "Services of interest" && value.includes(", ") ? "Services" : short}: ${value}`;
        })
        .join("\n"),
    );
    return [TEXT_GREETING, ...groups, cut ? TEXT_MORE : ""].filter(Boolean).join("\n\n");
  };

  if (compose(false).length <= maxChars) return compose(false);

  // 1. Shorten the notes to whatever fits, or drop them if only a stub would be left.
  const notes = fields.get("Notes");
  if (notes) {
    const keep = notes.length - (compose(true).length - maxChars) - "...".length;
    if (keep >= MIN_NOTES) fields.set("Notes", `${notes.slice(0, keep).trimEnd()}...`);
    else fields.delete("Notes");
  }

  // 2. Drop details from least to most important.
  for (const label of DROP_ORDER) {
    if (compose(true).length <= maxChars) break;
    fields.delete(label);
  }

  // 3. Still too long (e.g. a very long service list): hard-cut so the length guarantee holds.
  const text = compose(true);
  return text.length <= maxChars ? text : `${text.slice(0, maxChars - 3).trimEnd()}...`;
}

/**
 * Build an `sms:` link that opens the visitor's messaging app with `body` filled in.
 *
 * Format: `sms:+1XXXXXXXXXX?&body=…`. The `?&` form is accepted by iOS Messages and by
 * Google Messages and Samsung Messages on Android; a plain `?body=` is ignored by some
 * older iOS versions. Some Android messaging apps ignore the body entirely, and desktop
 * browsers only act if a handler is set up (macOS Messages, Windows Phone Link), which is
 * why the caller also copies the text to the clipboard. The body is percent-encoded, so
 * line breaks, &, #, +, accents and emoji survive.
 *
 * @param phone E.164 number, with or without a leading `tel:` (e.g. contact.phone.tel)
 */
export function buildSmsHref(phone: string, body?: string): string {
  const number = phone.replace(/^tel:/, "").replace(/[^\d+]/g, "");
  if (!/^\+\d{8,15}$/.test(number)) throw new Error(`buildSmsHref: expected an E.164 number, got "${phone}"`);
  return body ? `sms:${number}?&body=${encodeURIComponent(body)}` : `sms:${number}`;
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Storage can be unavailable (private mode, blocked cookies) — failures are swallowed. */
export function saveQuoteSummary(summary: string, storage?: StorageLike): void {
  try {
    (storage ?? sessionStorage).setItem(QUOTE_SUMMARY_KEY, summary);
  } catch {
    /* ignore */
  }
}

export function loadQuoteSummary(storage?: StorageLike): string | null {
  try {
    return (storage ?? sessionStorage).getItem(QUOTE_SUMMARY_KEY);
  } catch {
    return null;
  }
}

export function clearQuoteSummary(storage?: StorageLike): void {
  try {
    (storage ?? sessionStorage).removeItem(QUOTE_SUMMARY_KEY);
  } catch {
    /* ignore */
  }
}
