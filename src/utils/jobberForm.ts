/**
 * Loading states for Jobber's embedded request form (JobberForm.astro, docs/JOBBER.md).
 *
 * Jobber's script downloads the form page, then adds its iframe or its own error message. The
 * frame is cross-origin, so a loaded frame proves nothing: it may hold an error page. The one
 * positive sign is the height the running form posts to this window, which Jobber's own script
 * uses to size the frame. We only listen for that message; the frame itself is never touched,
 * apart from giving it a title.
 *
 *   loading → slow → fallback        nothing usable in time (a late form can still recover)
 *   loading | slow → present         frame loaded, not confirmed yet
 *   present → ready | unconfirmed    height received | no height: show the frame with a hint
 *   any → ready                      loaded and confirmed
 *   any but ready → failed           script blocked, or Jobber shows its own error
 */
export type JobberState =
  | "loading"
  | "slow"
  | "present"
  | "unconfirmed"
  | "ready"
  | "fallback"
  | "failed";
export type JobberEvent = "slow" | "timeout" | "loaded" | "grace" | "confirmed" | "error";

export const SLOW_MS = 5_000;
export const TIMEOUT_MS = 12_000;
/** How long a loaded frame may stay unconfirmed before the loading message is cleared. */
export const GRACE_MS = 4_000;
/** Touch screens send the click a moment after the finger lifts. */
export const TAP_MS = 400;

export function nextJobberState(state: JobberState, event: JobberEvent): JobberState {
  if (state === "ready" || state === "failed") return state;
  switch (event) {
    case "error":
      return "failed";
    case "confirmed":
      return "ready";
    case "slow":
      return state === "loading" ? "slow" : state;
    case "timeout":
      return state === "loading" || state === "slow" ? "fallback" : state;
    // After the fallback, only a confirmed form replaces it.
    case "loaded":
      return state === "loading" || state === "slow" ? "present" : state;
    case "grace":
      return state === "present" ? "unconfirmed" : state;
  }
}

/** The running form reports its height as "912px"; Jobber's other messages are words. */
export const isHeightMessage = (data: unknown): boolean =>
  typeof data === "string" && /^[1-9]\d*(\.\d+)?px$/.test(data);

const ANNOUNCE: Partial<Record<JobberState, string>> = {
  slow: "The estimate form is taking longer than usual. You can also open it in a new tab, call or text us.",
  unconfirmed: "If the estimate form looks blank, open it in a new tab, call or text us.",
  fallback: "The form isn't loading right now. Open it in its own tab, or call or text us.",
  failed: "The form isn't loading right now. Open it in its own tab, or call or text us.",
  ready: "The estimate form is ready.",
};

const EMBED = "https://d3ey4dbjkt2f6s.cloudfront.net/assets";

export function loadJobberForm(container: HTMLElement): void {
  if (container.dataset.jobberState) return; // already started
  let state: JobberState = "loading";
  container.dataset.jobberState = state;

  const { clienthubId, formUrl } = container.dataset as { clienthubId: string; formUrl: string };
  const host = document.getElementById(clienthubId)!;
  const fallback = container.querySelector<HTMLElement>("[data-jobber-fallback]")!;
  const showForm = container.querySelector<HTMLButtonElement>("[data-jobber-show]")!;
  const announcer = container.querySelector<HTMLElement>("[data-jobber-status]")!;
  const formOrigin = new URL(formUrl).origin;

  const listening = new AbortController();
  const { signal } = listening;
  const timers: number[] = [];
  let frame: HTMLIFrameElement | null = null;
  let loaded = false;
  let confirmed = false;
  let pointerDown = false;
  let release: number | undefined;

  // Only on a change, so the same message is not read out twice (fallback, then failed).
  const announce = (text: string) => {
    if (announcer.textContent !== text) announcer.textContent = text;
  };

  const apply = (next: JobberState) => {
    if (next === state) return;
    state = next;
    container.dataset.jobberState = state;
    if (state === "unconfirmed") container.dataset.jobberHint = "";
    announce(ANNOUNCE[state] ?? "");
    if (state === "ready" || state === "failed") {
      timers.forEach((t) => window.clearTimeout(t));
      observer.disconnect();
      listening.abort();
    }
  };

  // A late form never replaces the fallback under someone's finger, cursor or keyboard focus. A
  // press anywhere counts, because the swap also moves everything below the form.
  // It waits until they leave, or press "Show the form".
  const inUse = () =>
    fallback.contains(document.activeElement) ||
    (window.matchMedia("(hover: hover)").matches && fallback.matches(":hover"));

  const confirm = (force = false) => {
    if (!loaded || !confirmed) return;
    // Change nothing mid-press, not even the button: it would push the page down. Runs again on release.
    if (state === "fallback" && pointerDown && !force) return;
    if (state === "fallback" && !force && inUse()) {
      if (showForm.hidden) {
        showForm.hidden = false;
        announce("The estimate form has loaded. Choose Show the form to use it.");
      }
      return;
    }
    apply(nextJobberState(state, "confirmed"));
  };
  const send = (event: JobberEvent) => apply(nextJobberState(state, event));

  /** React to what Jobber's script adds: its error message, or its frame. */
  const inspect = () => {
    if (host.querySelector(".jobber-flash--error")) return send("error");
    if (frame) return;
    frame = host.querySelector("iframe");
    if (!frame) return;
    // Jobber's frame has no title, and screen readers announce frames by it.
    if (!frame.title) frame.title = "Estimate request form";
    frame.addEventListener(
      "load",
      () => {
        loaded = true;
        send("loaded");
        timers.push(window.setTimeout(() => send("grace"), GRACE_MS));
        confirm();
      },
      { once: true, signal }
    );
  };
  const observer = new MutationObserver(inspect);
  observer.observe(host, { childList: true, subtree: true });

  window.addEventListener(
    "message",
    (e) => {
      if (
        !frame ||
        e.source !== frame.contentWindow ||
        e.origin !== formOrigin ||
        !isHeightMessage(e.data)
      )
        return;
      confirmed = true;
      confirm();
    },
    { signal }
  );

  // Checked after the event, once focus or the click has settled.
  const settle = () => window.setTimeout(() => confirm());
  window.addEventListener(
    "pointerdown",
    () => {
      window.clearTimeout(release);
      pointerDown = true;
    },
    { signal }
  );
  for (const type of ["pointerup", "pointercancel"] as const) {
    window.addEventListener(
      type,
      () => {
        if (!pointerDown) return;
        window.clearTimeout(release);
        release = window.setTimeout(() => {
          pointerDown = false;
          confirm();
        }, TAP_MS);
      },
      { signal }
    );
  }
  fallback.addEventListener("pointerleave", settle, { signal });
  fallback.addEventListener("focusout", settle, { signal });
  showForm.addEventListener(
    "click",
    () => {
      confirm(true);
      frame?.focus();
    },
    { signal }
  );

  timers.push(
    window.setTimeout(() => send("slow"), SLOW_MS),
    window.setTimeout(() => send("timeout"), TIMEOUT_MS)
  );

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.media = "screen";
  stylesheet.href = `${EMBED}/external/work_request_embed.css`;
  document.head.appendChild(stylesheet);

  const script = document.createElement("script");
  script.src = `${EMBED}/static_link/work_request_embed_snippet.js`;
  script.setAttribute("clienthub_id", clienthubId);
  script.setAttribute("form_url", formUrl);
  script.async = true;
  script.addEventListener("error", () => send("error"), { signal });
  document.body.appendChild(script);
}

/** Start loading as the form nears the screen. */
export function initJobberForms(): void {
  const containers = document.querySelectorAll<HTMLElement>("[data-jobber-form]");
  if (!("IntersectionObserver" in window)) {
    containers.forEach(loadJobberForm);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        loadJobberForm(entry.target as HTMLElement);
      }
    },
    { rootMargin: "200px" }
  );
  containers.forEach((container) => observer.observe(container));
}
