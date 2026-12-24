/**
 * "Text this to us": opens the visitor's own messaging app with their project summary
 * filled in. Jobber (/book/) stays the primary path; this is the secondary option.
 *
 * Privacy and safety:
 * - The sms: link is built only inside the click handler and handed straight to the
 *   browser. It is never written to an href, the page, history, storage or analytics.
 * - Nothing is sent automatically: the messaging app opens with a draft.
 * - The CTA event (src/utils/track.ts) carries only { type: "text", path }.
 *
 * Markup: a <button data-text-handoff hidden> plus an element with
 * data-text-handoff-status for feedback. The button stays hidden without JavaScript,
 * where the plain "Text us" link (textUsHref) is shown instead.
 */
import { contact } from "@data/contact";
import { buildSmsHref, fitSummaryForText } from "@utils/quoteSummary";

/** Plain `sms:` link with no body, for static "Text us" links. */
export const textUsHref = buildSmsHref(contact.phone.tel);

export const TEXT_HANDOFF_HELP =
  "Opens your phone's messaging app with your project details filled in. Nothing is sent until you press send.";

interface Options {
  /** Returns the current summary text, or null/empty when there is nothing to send yet. */
  getSummary: () => string | null | undefined;
  status?: HTMLElement | null;
  /** Injected for tests; defaults to assigning window.location.href. */
  open?: (href: string) => void;
  clipboard?: Pick<Clipboard, "writeText"> | undefined;
}

export function wireTextHandoff(button: HTMLButtonElement, options: Options): void {
  const open = options.open ?? ((href: string) => window.location.assign(href));
  const clipboard =
    options.clipboard ?? (typeof navigator !== "undefined" ? navigator.clipboard : undefined);
  button.hidden = false;
  const help = button.parentElement?.querySelector<HTMLElement>("[data-text-handoff-help]");
  if (help) help.hidden = false;
  const status =
    options.status ??
    button.parentElement?.querySelector<HTMLElement>("[data-text-handoff-status]") ??
    null;

  button.addEventListener("click", async () => {
    const summary = options.getSummary();
    const body = fitSummaryForText(summary && summary.trim() ? summary : "");

    // Start the clipboard copy (so the visitor can paste if their messaging app ignores
    // the body) and open the messaging app in the same synchronous step as the tap:
    // iOS Safari may refuse to open an app after an await.
    let copying: Promise<void> | undefined;
    try {
      copying = clipboard?.writeText(body);
    } catch {
      copying = Promise.reject(new Error("clipboard unavailable"));
    }
    open(buildSmsHref(contact.phone.tel, body));

    let copied = false;
    try {
      await copying;
      copied = Boolean(copying);
    } catch {
      copied = false;
    }
    if (status) {
      status.textContent = copied
        ? "Opening your messaging app. Your details are also copied, in case they don't fill in."
        : `Opening your messaging app. If nothing happens, text us at ${contact.phone.display}.`;
    }
  });
}
