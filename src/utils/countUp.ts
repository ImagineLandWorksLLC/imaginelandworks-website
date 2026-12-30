/**
 * Count-up for [data-count] numbers ("200+", "100%"), as a progressive enhancement.
 * The final value is already in the HTML. It only drops to zero when the number scrolls into
 * view, and stays untouched without IntersectionObserver or under reduced motion.
 */
const DURATION_MS = 2000;

/** "200+" at 0.5 progress (eased) gives "175+". Text without a number is returned unchanged. */
export function countUpText(stat: string, progress: number): string {
  const match = stat.match(/^(\D*)(\d[\d,]*)(.*)$/);
  if (!match || progress >= 1) return stat;
  const [, prefix, digits, suffix] = match;
  const target = Number(digits!.replace(/,/g, ""));
  const eased = 1 - Math.pow(1 - Math.max(0, progress), 3);
  const value = Math.round(target * eased);
  return `${prefix}${digits!.includes(",") ? value.toLocaleString("en-US") : value}${suffix}`;
}

export function initCountUp(doc: Document = document, win: Window & typeof globalThis = window): void {
  // Read live, so turning on reduced motion mid-count shows the final number at once.
  const reduced = win.matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in win) || reduced.matches) return;

  const run = (el: HTMLElement) => {
    if (reduced.matches) return;
    const stat = el.textContent ?? "";
    let start: number | undefined;
    const tick = (now: number) => {
      start ??= now;
      const progress = reduced.matches ? 1 : (now - start) / DURATION_MS;
      el.textContent = countUpText(stat, progress);
      if (progress < 1) win.requestAnimationFrame(tick);
    };
    win.requestAnimationFrame(tick);
  };

  const observer = new win.IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        obs.unobserve(entry.target);
        run(entry.target as HTMLElement);
      }
    },
    { threshold: 0.5 },
  );
  doc.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => observer.observe(el));
}
