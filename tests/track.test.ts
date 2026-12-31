/**
 * Analytics-safety guard for the CTA hook and the text-message handoff.
 * The `ilw:cta` event may only ever carry { type, path }, never anything the visitor
 * entered; the sms: link is built at click time and goes only to the opener.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { initCtaTracking, type CtaEventDetail } from "@utils/track";
import { wireTextHandoff } from "@utils/textHandoff";

const PRIVATE_SUMMARY = [
  "Project summary (from the website project planner)",
  "Services of interest: Land Clearing",
  "ZIP code: 33811",
  "Notes: 123 Example Rd, call Jane at 555-0100, gate code 4321",
].join("\n");

/** Minimal DOM stand-ins built on Node's EventTarget (the suite runs without a DOM). */
function fakeButton(cta?: string) {
  const el = new EventTarget() as EventTarget & {
    hidden: boolean;
    dataset: Record<string, string>;
    closest: (sel: string) => unknown;
  };
  el.hidden = true;
  el.dataset = cta ? { cta } : {};
  el.closest = (sel: string) => (sel === "[data-cta]" && cta ? el : null);
  return el;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CTA tracking payload", () => {
  it("sends exactly { type, path } for a text-handoff click, with no summary content", async () => {
    vi.stubGlobal("location", { pathname: "/plan-your-project/" });
    const doc = new EventTarget() as unknown as Document;
    const events: CtaEventDetail[] = [];
    doc.addEventListener("ilw:cta", (e) => events.push((e as CustomEvent<CtaEventDetail>).detail));
    initCtaTracking(doc);

    const button = fakeButton("text");
    const opened: string[] = [];
    wireTextHandoff(button as unknown as HTMLButtonElement, {
      getSummary: () => PRIVATE_SUMMARY,
      open: (href) => opened.push(href),
      clipboard: { writeText: async () => {} },
    });

    // The document-level tracker sees the click (as a bubbling click would reach it).
    const click = new Event("click");
    Object.defineProperty(click, "target", { value: button });
    doc.dispatchEvent(click);
    button.dispatchEvent(new Event("click"));
    await new Promise((r) => setTimeout(r, 0));

    expect(events).toEqual([{ type: "text", path: "/plan-your-project/" }]);
    expect(Object.keys(events[0]).sort()).toEqual(["path", "type"]);
    expect(JSON.stringify(events)).not.toMatch(/33811|Example|555|gate/);

    // The summary only reaches the sms: link handed to the opener.
    expect(opened).toHaveLength(1);
    expect(opened[0]).toMatch(/^sms:\+1\d{10}\?&body=/);
    expect(decodeURIComponent(opened[0])).toContain("ZIP: 33811");
  });

  it.each(["call", "email", "estimate"])("reports a %s click by type and page only", (type) => {
    vi.stubGlobal("location", { pathname: "/contact/" });
    const doc = new EventTarget() as unknown as Document;
    const events: CtaEventDetail[] = [];
    doc.addEventListener("ilw:cta", (e) => events.push((e as CustomEvent<CtaEventDetail>).detail));
    initCtaTracking(doc);
    const click = new Event("click");
    Object.defineProperty(click, "target", { value: fakeButton(type) });
    doc.dispatchEvent(click);
    expect(events).toEqual([{ type, path: "/contact/" }]);
  });

  it("reveals the button only once wired, and reports when copying is not possible", async () => {
    const button = fakeButton();
    const status = { textContent: "" } as HTMLElement;
    wireTextHandoff(button as unknown as HTMLButtonElement, {
      getSummary: () => null,
      status,
      open: () => {},
      clipboard: {
        writeText: async () => {
          throw new Error("denied");
        },
      },
    });
    expect(button.hidden).toBe(false);
    button.dispatchEvent(new Event("click"));
    await new Promise((r) => setTimeout(r, 0));
    expect(status.textContent).toMatch(/text us at/i);
  });
});
