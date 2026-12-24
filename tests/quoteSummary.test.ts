import { describe, expect, it } from "vitest";
import {
  buildQuoteSummary,
  buildSmsHref,
  clearQuoteSummary,
  fitSummaryForText,
  loadQuoteSummary,
  saveQuoteSummary,
  TEXT_GREETING,
  TEXT_MAX_CHARS,
  TEXT_MORE,
} from "@utils/quoteSummary";
import { contact } from "@data/contact";

const full = buildQuoteSummary({
  source: "project-planner",
  services: ["Land Clearing", "Site Preparation"],
  propertyType: "Vacant residential lot",
  outcome: "Build a home",
  acreage: "2.5 acres",
  vegetation: "Heavy brush and trees",
  terrain: "Some low, wet spots",
  access: "Narrow gate",
  haulDebris: true,
  zip: "33811",
  notes: "Gate code & corner stake #4 — call first. ".repeat(10),
  estimateRange: "$11,250–$20,000",
});

describe("text-message handoff: fitSummaryForText", () => {
  it("lays out a calculator estimate as short, spaced groups", () => {
    const s = buildQuoteSummary({
      source: "estimate-calculator",
      services: ["Land Clearing"],
      acreage: "2 acres",
      vegetation: "Heavy brush",
      haulDebris: true,
      zip: "33811",
      estimateRange: "$9,000–$16,000",
    });
    expect(fitSummaryForText(s)).toBe(
      [
        TEXT_GREETING,
        "",
        "Service: Land Clearing",
        "Size: 2 acres",
        "ZIP: 33811",
        "",
        "Vegetation: Heavy brush",
        "Debris hauling: Needed",
        "",
        "Online estimate: $9,000-$16,000 (not a quote)",
      ].join("\n"),
    );
  });

  it("leaves no stray blank lines when groups are empty, and drops the page-only heading", () => {
    const s = buildQuoteSummary({ source: "project-planner", services: ["Bush Hogging", "Tree Work"], notes: "Call after 5" });
    const body = fitSummaryForText(s);
    expect(body).toBe(`${TEXT_GREETING}\n\nServices: Bush Hogging, Tree Work\n\nNotes: Call after 5`);
  });

  it("uses plain punctuation so the text is not split into extra SMS parts", () => {
    // eslint-disable-next-line no-control-regex
    expect(fitSummaryForText(full)).toMatch(/^[\x00-\x7F]*$/);
  });

  it("never exceeds the cap, at the default and at tight limits", () => {
    for (const max of [TEXT_MAX_CHARS, 400, 250, 180]) {
      expect(fitSummaryForText(full, max).length).toBeLessThanOrEqual(max);
    }
  });

  it("keeps services, size, ZIP and range; shortens notes first, then drops low-priority lines", () => {
    const body = fitSummaryForText(full, 400);
    for (const kept of ["Land Clearing, Site Preparation", "2.5 acres", "33811", "$11,250-$20,000"]) {
      expect(body).toContain(kept);
    }
    expect(body).toContain(TEXT_MORE);
    // Access is the first detail to go; property type is the last.
    const tight = fitSummaryForText(full, 330);
    expect(tight).not.toContain("Access:");
    expect(tight).toContain("Size: 2.5 acres");
  });

  it("handles an empty summary and blank notes", () => {
    expect(fitSummaryForText("")).toBe(TEXT_GREETING);
    const s = buildQuoteSummary({ source: "project-planner", services: ["Pond Cleaning"], notes: "   " });
    expect(fitSummaryForText(s)).not.toContain("Notes");
  });
});

describe("text-message handoff: buildSmsHref", () => {
  it("uses the E.164 business number from contact.ts", () => {
    expect(buildSmsHref(contact.phone.tel)).toBe(`sms:${contact.phone.tel.replace("tel:", "")}`);
    expect(contact.phone.tel).toMatch(/^tel:\+1\d{10}$/);
  });

  it("percent-encodes line breaks, &, #, +, accents and emoji", () => {
    const body = "Line 1\nA & B #4 + more é 🌲";
    const href = buildSmsHref(contact.phone.tel, body);
    expect(href).toMatch(/^sms:\+1\d{10}\?&body=/);
    const encoded = href.split("?&body=")[1];
    expect(encoded).not.toMatch(/[\n&#+ ]/);
    expect(encoded).toContain("%0A");
    expect(decodeURIComponent(encoded)).toBe(body);
  });

  it("rejects anything that is not an E.164 number", () => {
    expect(() => buildSmsHref("8136909943")).toThrow();
    expect(() => buildSmsHref("tel:+1")).toThrow();
  });
});

describe("quote summary", () => {
  it("includes the details provided and labels the range as not a quote", () => {
    const s = buildQuoteSummary({
      source: "estimate-calculator",
      services: ["Land Clearing"],
      acreage: "2 acres",
      zip: "33811",
      estimateRange: "$9,000–$16,000",
    });
    expect(s).toContain("Land Clearing");
    expect(s).toContain("2 acres");
    expect(s).toContain("(not a quote)");
  });

  it("omits empty fields", () => {
    const s = buildQuoteSummary({ source: "project-planner", services: ["Bush Hogging"] });
    expect(s).not.toMatch(/ZIP|Terrain|Notes/);
  });

  it("has no contact-detail fields and truncates free-text notes", () => {
    const s = buildQuoteSummary({ source: "project-planner", services: [], notes: "x".repeat(1000) });
    expect(s).not.toMatch(/phone|email|name:/i);
    expect(s.length).toBeLessThan(450);
  });

  it("round-trips through storage and survives storage failures", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    saveQuoteSummary("hello", storage);
    expect(loadQuoteSummary(storage)).toBe("hello");
    clearQuoteSummary(storage);
    expect(loadQuoteSummary(storage)).toBeNull();

    const broken = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => saveQuoteSummary("x", broken)).not.toThrow();
    expect(loadQuoteSummary(broken)).toBeNull();
  });
});
