import { SIDEBAR_KEY, writeStored } from "../lib/ui-state.ts";

/** Keep in sync with the drawer breakpoint in layout.css. */
const DRAWER_QUERY = "(max-width: 760px)";

/**
 * One sidebar, two behaviours: on wide screens it is an in-flow column that
 * collapses (remembered across visits); on narrow screens it is a modal drawer
 * that opens over the page and is never remembered open. Until the reader
 * picks a state, the page's default from the layout applies. The search button
 * opens the sidebar at its field without changing the remembered state.
 */
export function initSidebar(): void {
  const root = document.documentElement;
  const sidebar = document.getElementById("sidebar");
  const toggle = document.getElementById("sidebar-toggle");
  const main = document.getElementById("main");
  const backdrop = document.querySelector<HTMLElement>("[data-drawer-backdrop]");
  if (!sidebar || !toggle || !main || !backdrop) return;
  const drawerMedia = window.matchMedia(DRAWER_QUERY);

  const isDrawer = () => drawerMedia.matches;
  const drawerOpen = () => root.dataset.drawer === "open";

  function sync(): void {
    if (!sidebar || !toggle || !main || !backdrop) return;
    if (isDrawer()) {
      const open = drawerOpen();
      sidebar.setAttribute("role", "dialog");
      sidebar.toggleAttribute("aria-modal", open);
      sidebar.inert = !open;
      main.inert = open;
      backdrop.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    } else {
      const collapsed = root.dataset.sidebar === "collapsed";
      sidebar.removeAttribute("role");
      sidebar.removeAttribute("aria-modal");
      sidebar.inert = collapsed;
      main.inert = false;
      backdrop.hidden = true;
      toggle.setAttribute("aria-expanded", String(!collapsed));
    }
  }

  function openDrawer(): void {
    root.dataset.drawer = "open";
    sync();
    sidebar?.querySelector<HTMLElement>("#search-input")?.focus();
  }

  function closeDrawer(): void {
    if (!drawerOpen()) return;
    delete root.dataset.drawer;
    sync();
    toggle?.focus();
  }

  toggle.addEventListener("click", () => {
    if (isDrawer()) {
      if (drawerOpen()) closeDrawer();
      else openDrawer();
      return;
    }
    const collapse = root.dataset.sidebar !== "collapsed";
    if (collapse) root.dataset.sidebar = "collapsed";
    else delete root.dataset.sidebar;
    writeStored(SIDEBAR_KEY, collapse ? "collapsed" : "expanded");
    sync();
  });

  document.querySelector("[data-search-open]")?.addEventListener("click", () => {
    if (isDrawer()) {
      openDrawer();
      return;
    }
    delete root.dataset.sidebar;
    sync();
    sidebar.querySelector<HTMLElement>("#search-input")?.focus();
  });

  backdrop.addEventListener("click", closeDrawer);
  sidebar.querySelector("[data-drawer-close]")?.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isDrawer()) closeDrawer();
  });
  drawerMedia.addEventListener("change", () => {
    delete root.dataset.drawer;
    sync();
  });

  sync();
  const list = sidebar.querySelector<HTMLElement>("[data-toc]");
  const current = sidebar.querySelector<HTMLElement>('[aria-current="page"]');
  if (list && current) centreInList(list, current);
}

/**
 * Scrolls only the list. scrollIntoView would also scroll the window, which
 * hides the top of the page on load.
 */
function centreInList(list: HTMLElement, item: HTMLElement): void {
  const offset = item.getBoundingClientRect().top - list.getBoundingClientRect().top;
  list.scrollTop += offset - (list.clientHeight - item.offsetHeight) / 2;
}
