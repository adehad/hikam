import "../../styles/editor.css";
import type { Language } from "../../schema/anchor.ts";
import { initBaseTextTools } from "./base-text.ts";
import type { ComposerOptions } from "./composer.ts";
import { editSession } from "../edit-mode.ts";
import { textButton, type AphorismPage } from "./page.ts";
import { initReviewFlag } from "./review.ts";
import { offsetsFromRange } from "./text-offsets.ts";

export type Selected = { lang: Language; start: number; end: number; range: Range };

/** Editing tools for the signed-in master. */
export async function initMaster(page: AphorismPage): Promise<void> {
  if (!(await editSession())) return;
  page.masterTools.hidden = false;

  const openComposer = async (options: ComposerOptions) => {
    const composer = await import("./composer.ts");
    composer.openComposer(page, options);
  };

  page.noteActions = (note) => [textButton("Edit", () => openComposer({ note }), "primary")];
  if (page.openId !== null) page.openNote(page.openId, { focus: false });

  initSelection(page, (selected) => openComposer({ selected }));
  initBaseTextTools(page);
  await initReviewFlag(page);
}

/** The selection inside one base text, trimmed of surrounding whitespace. */
export function selectionIn(page: AphorismPage): Selected | null {
  const selection = document.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  const langs = (["ar", "en"] as const).filter((lang) =>
    range.intersectsNode(page.container(lang)),
  );
  const lang = langs.length === 1 ? langs[0] : undefined;
  if (lang === undefined) return null;
  const container = page.container(lang);
  const text = page.text(lang);
  if (text === null) return null;
  const clipped = range.cloneRange();
  if (!container.contains(clipped.startContainer)) clipped.setStart(container, 0);
  if (!container.contains(clipped.endContainer)) {
    clipped.setEnd(container, container.childNodes.length);
  }
  const offsets = offsetsFromRange(container, clipped);
  if (offsets === null) return null;
  let { start, end } = offsets;
  while (start < end && /\s/.test(text.charAt(start))) start++;
  while (end > start && /\s/.test(text.charAt(end - 1))) end--;
  if (end <= start) return null;
  return { lang, start, end, range: clipped };
}

type SelectionListener = (selected: Selected) => void;
let pairListener: SelectionListener | null = null;

/** While set, the next selection goes to the listener (pairing a span) instead of the Annotate button. */
export function capturePairSelection(listener: SelectionListener | null): void {
  pairListener = listener;
}

function initSelection(page: AphorismPage, annotate: SelectionListener): void {
  const button = textButton(
    "Annotate",
    () => {
      const selected = selectionIn(page);
      button.hidden = true;
      if (selected) annotate(selected);
    },
    "primary annotate-button",
  );
  button.hidden = true;
  page.folio.append(button);

  const update = () => {
    const selected = selectionIn(page);
    if (selected && pairListener) {
      pairListener(selected);
      button.hidden = true;
      return;
    }
    if (!selected) {
      button.hidden = true;
      return;
    }
    const rects = selected.range.getClientRects();
    const last = rects[rects.length - 1];
    if (!last) return;
    const folio = page.folio.getBoundingClientRect();
    button.style.left = `${Math.max(8, last.right - folio.left - 40)}px`;
    button.style.top = `${last.bottom - folio.top + 6}px`;
    button.hidden = false;
  };
  for (const lang of ["ar", "en"] as const) {
    page.container(lang).addEventListener("mouseup", () => setTimeout(update));
    page.container(lang).addEventListener("keyup", update);
    page.container(lang).addEventListener("touchend", () => setTimeout(update, 300));
  }
  document.addEventListener("selectionchange", () => {
    if (document.getSelection()?.isCollapsed) button.hidden = true;
  });
}
