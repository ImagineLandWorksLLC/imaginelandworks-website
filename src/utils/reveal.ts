/**
 * Scroll reveal for [data-reveal] elements, as a progressive enhancement.
 *
 * Only elements that start below the fold are hidden (by adding .reveal-pending), and
 * only once this script runs, so content is never hidden when JavaScript is off or
 * fails, nothing above the fold flashes, and reduced-motion users see everything at once.
 * The styles live in src/assets/css/app.css.
 */
export function initReveal(doc: Document = document, win: Window = window): void {
  if (!("IntersectionObserver" in win)) return;
  if (win.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const items = Array.from(doc.querySelectorAll<HTMLElement>("[data-reveal]"));
  const below = items.filter((el) => el.getBoundingClientRect().top > win.innerHeight);
  if (!below.length) return;

  const observer = new win.IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );

  for (const el of below) {
    el.classList.add("reveal-pending");
    observer.observe(el);
  }

  // Anything still pending when the visitor jumps (anchor link, find-in-page, print)
  // is shown at once rather than left invisible.
  const revealAll = () => below.forEach((el) => el.classList.add("in-view"));
  win.addEventListener("hashchange", revealAll, { once: true });
  win.addEventListener("beforeprint", revealAll, { once: true });
}
