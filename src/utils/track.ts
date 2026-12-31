/**
 * Conversion-tracking hook. Key calls to action carry `data-cta` ("call", "text", "email",
 * "estimate", "book-fallback"); a click dispatches an `ilw:cta` DOM event with that type and the page path.
 * The detail is exactly { type, path } and nothing else (tests/track.test.ts enforces this).
 *
 * Nothing is sent anywhere. The site has no analytics tool beyond Cloudflare's cookieless page
 * views, and adding one needs an owner decision, a Privacy Policy update and a consent review
 * first. When that is approved, listen for `ilw:cta` in one place and forward it to the tool.
 * Never include quote-summary contents or anything the visitor typed.
 */
export type CtaType = "call" | "text" | "email" | "estimate" | "book-fallback";

export interface CtaEventDetail {
  type: CtaType;
  path: string;
}

export function initCtaTracking(doc: Document = document): void {
  doc.addEventListener("click", (event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>("[data-cta]");
    if (!target) return;
    const detail: CtaEventDetail = { type: target.dataset.cta as CtaType, path: location.pathname };
    doc.dispatchEvent(new CustomEvent<CtaEventDetail>("ilw:cta", { detail }));
  });
}
