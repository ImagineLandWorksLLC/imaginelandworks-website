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
export const TEXT_GREETING = "Hi Imagine Land Works, I'd like a free estimate.";
export const TEXT_MORE = "(More details when we talk.)";
/**
 * Default cap on the message body. Keeps the sms: link comfortably short for every
 * phone handler, and the message readable as a single text thread.
 */
export const TEXT_MAX_CHARS = 700;

/** Lines that are always kept: the summary header plus what the estimate depends on. */
const KEEP = ["Services of interest", "Approximate size", "ZIP code", "Preliminary planning range"];
/** Lines dropped first when the message is too long, in this order (Notes is shortened before it is dropped). */
const DROP_ORDER = ["Access", "Terrain", "Vegetation", "Debris hauling", "Goal", "Property type"];

const labelOf = (line: string) => line.slice(0, Math.max(0, line.indexOf(":")));

/**
 * Turn a project summary (as built by buildQuoteSummary, or as stored for /book/) into
 * a text-message body no longer than maxChars. Notes are shortened first, then the
 * lowest-priority detail lines are dropped; the service, size, ZIP and range are kept.
 */
export function fitSummaryForText(summary: string, maxChars: number = TEXT_MAX_CHARS): string {
  const head = TEXT_GREETING;
  const lines = summary.split("\n").map((l) => l.trimEnd()).filter(Boolean);
  const compose = (ls: string[], cut: boolean) => [head, ...ls, ...(cut ? [TEXT_MORE] : [])].join("\n");

  let current = [...lines];
  if (compose(current, false).length <= maxChars) return compose(current, false);

  // 1. Shorten the notes line to whatever fits (keeping at least a useful stub).
  const notesIdx = current.findIndex((l) => labelOf(l) === "Notes");
  if (notesIdx >= 0) {
    const over = compose(current, true).length - maxChars;
    const notes = current[notesIdx];
    const keepLen = notes.length - over - 1; // room for the ellipsis
    if (keepLen >= "Notes: ".length + 40) {
      current[notesIdx] = `${notes.slice(0, keepLen).trimEnd()}…`;
    } else {
      current.splice(notesIdx, 1);
    }
    if (compose(current, true).length <= maxChars) return compose(current, true);
  }

  // 2. Drop detail lines from least to most important.
  for (const label of DROP_ORDER) {
    current = current.filter((l) => labelOf(l) !== label);
    if (compose(current, true).length <= maxChars) return compose(current, true);
  }

  // 3. Still too long (e.g. a very long service list): keep only the essential lines,
  //    then hard-cut as a last resort so the length guarantee always holds.
  current = current.filter((l, i) => i === 0 || KEEP.includes(labelOf(l)));
  const text = compose(current, true);
  return text.length <= maxChars ? text : `${text.slice(0, maxChars - 1).trimEnd()}…`;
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
