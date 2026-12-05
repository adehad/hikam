/**
 * The right-hand menu: a modal <dialog> drawer. Any element with
 * [data-menu-open] opens it; a click on the backdrop, the close button or
 * Escape closes it, and focus returns to the opener.
 */
export function initSiteMenu(): void {
  const menu = document.getElementById("site-menu");
  if (!(menu instanceof HTMLDialogElement)) return;
  const openers = document.querySelectorAll<HTMLElement>("[data-menu-open]");

  const sync = () => {
    for (const opener of openers) opener.setAttribute("aria-expanded", String(menu.open));
  };

  for (const opener of openers) {
    opener.addEventListener("click", () => {
      menu.showModal();
      sync();
    });
  }
  menu.querySelector("[data-menu-close]")?.addEventListener("click", () => menu.close());
  // The dialog box fills the drawer, so a click whose target is the dialog itself landed on the backdrop.
  menu.addEventListener("click", (event) => {
    if (event.target === menu) menu.close();
  });
  menu.addEventListener("close", sync);
}
