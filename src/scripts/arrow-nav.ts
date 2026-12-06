/**
 * Left and Right arrows follow the headpiece's previous and next links, whose
 * chevrons point the same way. The keys are left alone wherever they already
 * mean something: in a field, a toolbar, menu or dialog, with a modifier held,
 * over a text selection, and while an editor is open, so a draft is never
 * navigated away from.
 */
export function initArrowNavigation(): void {
  document.addEventListener("keydown", (event) => {
    const rel = REL[event.key];
    if (rel === undefined || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (document.getSelection()?.isCollapsed === false) return;
    if (claimsArrows(event.target) || document.querySelector(BLOCKING) !== null) return;
    const link = document.querySelector<HTMLAnchorElement>(`[data-headpiece-bar] a[rel="${rel}"]`);
    if (!link) return;
    event.preventDefault();
    link.click();
  });
}

const REL: Readonly<Record<string, "prev" | "next">> = { ArrowLeft: "prev", ArrowRight: "next" };

/** Open modals and editors anywhere on the page. */
const BLOCKING = "dialog[open], [aria-modal='true'], .inline-editor, .composer-surface";

const OWNS_ARROWS = [
  "input",
  "textarea",
  "select",
  "[contenteditable]",
  "dialog",
  "[role='dialog']",
  "[role='toolbar']",
  "[role='menu']",
  "[role='menubar']",
  "[role='listbox']",
  "[role='tablist']",
  "[role='slider']",
  "[role='radiogroup']",
].join(", ");

function claimsArrows(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  return target.closest(OWNS_ARROWS) !== null;
}
