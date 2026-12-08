/**
 * Header behaviour for NavBar.astro.
 *
 * - Publishes the header height as --header-h (used for scroll-padding-top, so anchor
 *   targets are not hidden under the sticky header).
 * - Toggles header.is-scrolled once the page has scrolled.
 * - Mobile menu: aria-expanded in sync, focus moves into the menu on open and back to
 *   the toggle on close; Escape, an outside click, or choosing a link closes it.
 *   Until this runs, the menu is a plain visible list (no-JS fallback), and the toggle
 *   button stays hidden.
 */
export function initSiteNav(doc: Document = document, win: Window = window): void {
  const root = doc.documentElement;
  const header = doc.querySelector<HTMLElement>("header");
  const btn = doc.getElementById("menu-btn") as HTMLButtonElement | null;
  const menu = doc.getElementById("mobile-menu");

  // Sticky-header height for anchor offsets
  if (header) {
    const setHeight = () => root.style.setProperty("--header-h", `${header.offsetHeight}px`);
    setHeight();
    if ("ResizeObserver" in win) new win.ResizeObserver(setHeight).observe(header);

    const onScroll = () => header.classList.toggle("is-scrolled", win.scrollY > 8);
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
    if (open) menu!.querySelector<HTMLElement>("a[href]")?.focus();
    else if (restoreFocus) btn!.focus();
  }

  btn.addEventListener("click", () => setOpen(!isOpen(), { restoreFocus: true }));

  doc.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) setOpen(false, { restoreFocus: true });
  });

  doc.addEventListener("click", (e) => {
    const target = e.target as Node | null;
    if (isOpen() && target && !menu.contains(target) && !btn.contains(target)) setOpen(false);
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
