/**
 * The [data-tip] tooltips are pure CSS on hover and keyboard focus. Escape
 * hides them until the pointer or focus moves on, so a tooltip never has to
 * be chased away with the mouse (WCAG 1.4.13).
 */
export function initTooltips(): void {
  const root = document.documentElement;
  const show = () => delete root.dataset["tipsHidden"];
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") root.dataset["tipsHidden"] = "";
  });
  document.addEventListener("pointerover", show);
  document.addEventListener("focusin", show);
}
