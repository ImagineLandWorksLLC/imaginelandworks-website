/**
 * Shows the phone action bar (MobileActionBar.astro) only while the page's own opening buttons are
 * off screen or behind the bar. The styles in app.css hide it from the first paint, and only when
 * scripts can run, so it never flashes and is always there without JavaScript.
 */
export function initActionBar(doc: Document = document, win: Window = window): void {
  const bar = doc.querySelector<HTMLElement>("[data-action-bar]");
  if (!bar) return;
  const show = (on: boolean) => bar.toggleAttribute("data-waits", !on);

  const actions = doc.querySelector<HTMLElement>("[data-hero-actions] a");
  if (!actions || !("IntersectionObserver" in win)) return show(true);

  // The margins are the header (4rem) and the bar itself (about 5rem): a button under either one
  // is not usable.
  let wanted = true;
  new win.IntersectionObserver(
    (entries) => {
      // A fast scroll can queue several: only the newest counts.
      wanted = !entries.at(-1)!.isIntersecting;
      // Never hide it under someone's keyboard focus.
      if (wanted || !bar.contains(doc.activeElement)) show(wanted);
    },
    { rootMargin: "-64px 0px -80px 0px", threshold: 0.5 }
  ).observe(actions);
  bar.addEventListener("focusout", (e) => {
    if (!bar.contains(e.relatedTarget as Node | null)) show(wanted);
  });
}
