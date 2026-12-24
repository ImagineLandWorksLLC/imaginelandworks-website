/**
 * Header behaviour for NavBar.astro.
 *
 * - Publishes the bar height (never the open menu) as --header-h, used for scroll-padding-top
 *   and for the menu's own max-height. Measuring the whole header here would feed the menu's
 *   height back into its limit and make the open menu bounce on every frame.
 * - Toggles header.is-scrolled once the page has scrolled (separate on/off points, because the
 *   shorter bar moves the scroll position and a single threshold would flicker).
 * - Mobile menu: aria-expanded in sync, focus moves into the menu on open and back to
 *   the toggle on close; Escape, an outside click, or choosing a link closes it.
 *   Until this runs, the menu is a plain visible list (no-JS fallback), and the toggle
 *   button stays hidden.
 */
const SCROLLED_ON = 40;
const SCROLLED_OFF = 8;

export function nextScrolled(scrolled: boolean, y: number): boolean {
  return scrolled ? y > SCROLLED_OFF : y > SCROLLED_ON;
}

export function initSiteNav(doc: Document = document, win: Window = window): void {
  const root = doc.documentElement;
  const header = doc.querySelector<HTMLElement>("header");
  const bar = header?.querySelector<HTMLElement>(".nav-bar");
  const btn = doc.getElementById("menu-btn") as HTMLButtonElement | null;
  const menu = doc.getElementById("mobile-menu");

  // Sticky-header height for anchor offsets
  if (header && bar) {
    const setHeight = () => root.style.setProperty("--header-h", `${bar.offsetHeight}px`);
    setHeight();
    if ("ResizeObserver" in win) new win.ResizeObserver(setHeight).observe(bar);

    let scrolled = false;
    const onScroll = () => {
      scrolled = nextScrolled(scrolled, win.scrollY);
      header.classList.toggle("is-scrolled", scrolled);
    };
    onScroll();
    win.addEventListener("scroll", onScroll, { passive: true });
  }

  if (!btn || !menu) return;
  root.classList.add("nav-js");
  btn.hidden = false;

  const iconOpen = btn.querySelector(".menu-icon-open");
  const iconClose = btn.querySelector(".menu-icon-close");
  const isOpen = () => menu.classList.contains("is-open");

  function setOpen(open: boolean, { restoreFocus = false } = {}) {
    menu!.classList.toggle("is-open", open);
    btn!.setAttribute("aria-expanded", String(open));
    btn!.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    iconOpen?.classList.toggle("hidden", open);
    iconClose?.classList.toggle("hidden", !open);
    if (open) menu!.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });
    else if (restoreFocus) btn!.focus({ preventScroll: true });
  }

  btn.addEventListener("click", () => setOpen(!isOpen(), { restoreFocus: true }));

  doc.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) setOpen(false, { restoreFocus: true });
  });

  doc.addEventListener("click", (e) => {
    const target = e.target as Node | null;
    if (isOpen() && target && !menu.contains(target) && !btn.contains(target)) setOpen(false);
  });

  // Tabbing out of the menu closes it, so focus never lands on content behind the overlay.
  menu.addEventListener("focusout", (e) => {
    const next = e.relatedTarget as Node | null;
    if (isOpen() && next && !menu.contains(next) && !btn.contains(next)) setOpen(false);
  });

  // Same-page links (e.g. /#estimate) don't navigate away, so close explicitly.
  menu.addEventListener("click", (e) => {
    if ((e.target as Element | null)?.closest("a[href]")) setOpen(false);
  });

  // Closing when the layout grows past the mobile breakpoint keeps state honest.
  win.matchMedia?.("(min-width: 1024px)").addEventListener?.("change", (mq) => {
    if (mq.matches && isOpen()) setOpen(false);
  });
}
