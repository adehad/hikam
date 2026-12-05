import "../../styles/editor.css";
import type { Language } from "../../schema/anchor.ts";
import { EDITING_EVENT, editSession, isEditing } from "../edit-mode.ts";
import { initBaseTextTools } from "./base-text.ts";
import type { ComposerOptions } from "./composer.ts";
import { icon, iconButton, toolbar } from "./icons.ts";
import { isInlineEditing } from "./inline-edit.ts";
import { el, type AphorismPage } from "./page.ts";
import { initReviewFlag } from "./review.ts";
import { offsetsFromRange } from "./text-offsets.ts";
import { initTranslatorNoteTools } from "./translator-note.ts";

export type Selected = { lang: Language; start: number; end: number; range: Range };

const LANG_NAME: Record<Language, string> = { ar: "Arabic", en: "English" };

/** Editing tools for the signed-in master. */
export async function initMaster(page: AphorismPage): Promise<void> {
  if (!(await editSession())) return;
  page.masterTools.hidden = false;
  page.masterTools.classList.add("master-only");

  const openComposer = async (options: ComposerOptions) => {
    const composer = await import("./composer.ts");
    composer.openComposer(page, options);
  };

  page.noteActions = (note) =>
    isEditing()
      ? [iconButton("pencil", `Edit ḥāshiya ${note.number}`, () => openComposer({ note }))]
      : [];
  page.onNoteBody = (note) => {
    if (isEditing() && !isInlineEditing()) void openComposer({ note });
  };

  page.masterTools.append(hint());
  initSelection(page, (selected, pair) => openComposer({ selected, pair }));
  initBaseTextTools(page);
  initTranslatorNoteTools(page);
  initEmptyState(page);
  document.addEventListener(EDITING_EVENT, () => {
    if (page.openId !== null) page.openNote(page.openId, { focus: false });
  });
  if (page.openId !== null) page.openNote(page.openId, { focus: false });
  await initReviewFlag(page);
}

function hint(): HTMLElement {
  const line = el("p", "master-hint master-only");
  line.innerHTML =
    `<span>${icon("pencil", 14)} Click the text to edit it</span>` +
    `<span>${icon("annotate", 14)} Select words to annotate</span>`;
  return line;
}

/** The margin's prompt while an aphorism has no notes yet. */
function initEmptyState(page: AphorismPage): void {
  const empty = el("div", "notes-empty master-only");
  empty.innerHTML = `${icon("annotate", 20)}<p>No ḥawāshī yet. Select words in the Arabic or the English to write one.</p>`;
  page.panel.parentElement?.append(empty);
  const sync = () => {
    empty.hidden = page.notes.length > 0;
  };
  const previous = page.onRender;
  page.onRender = () => {
    previous();
    sync();
  };
  sync();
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

/** While set, the next selection goes to the listener (pairing a span) instead of the annotate tools. */
export function capturePairSelection(listener: SelectionListener | null): void {
  pairListener = listener;
}

/**
 * A small floating toolbar beside a selection in either text: annotate it, or
 * annotate it together with the matching words in the other language.
 */
function initSelection(
  page: AphorismPage,
  annotate: (selected: Selected, pair: boolean) => void,
): void {
  const tools = toolbar("Annotate the selection", "selection-tools");
  tools.hidden = true;
  const run = (pair: boolean) => {
    const selected = selectionIn(page);
    tools.hidden = true;
    if (selected) annotate(selected, pair);
  };
  const single = iconButton("annotate", "Annotate", () => run(false), "primary");
  const paired = iconButton("pair", "Annotate with the matching words", () => run(true));
  tools.append(single, paired);
  // Keep the text selected while the pointer presses a tool.
  tools.addEventListener("mousedown", (event) => event.preventDefault());
  page.folio.append(tools);

  const update = () => {
    const selected = isEditing() && !isInlineEditing() ? selectionIn(page) : null;
    if (selected && pairListener) {
      pairListener(selected);
      tools.hidden = true;
      return;
    }
    if (!selected) {
      tools.hidden = true;
      return;
    }
    const other: Language = selected.lang === "ar" ? "en" : "ar";
    const pairLabel = `Annotate with the matching ${LANG_NAME[other]} words`;
    paired.hidden = page.text(other) === null;
    paired.setAttribute("aria-label", pairLabel);
    paired.title = pairLabel;
    single.setAttribute("aria-label", `Annotate the ${LANG_NAME[selected.lang]}`);
    single.title = `Annotate the ${LANG_NAME[selected.lang]}`;

    const rects = [...selected.range.getClientRects()].filter((r) => r.width > 0);
    const last = rects.at(-1);
    if (!last) return;
    tools.hidden = false;
    const folio = page.folio.getBoundingClientRect();
    const width = tools.offsetWidth;
    // The selection's end: the right edge in English, the left edge in Arabic.
    const x = (selected.lang === "ar" ? last.left : last.right) - folio.left;
    const left = Math.min(Math.max(8, x - width / 2), folio.width - width - 8);
    // Above the selection, unless that would tuck it under the top bar or the stuck headpiece.
    const ceiling = Math.max(
      0,
      ...[...document.querySelectorAll(".topbar, [data-headpiece-bar]")].map(
        (bar) => bar.getBoundingClientRect().bottom,
      ),
    );
    const above = last.top - folio.top - tools.offsetHeight - 8;
    const top = above + folio.top > ceiling + 8 ? above : last.bottom - folio.top + 8;
    tools.style.left = `${left}px`;
    tools.style.top = `${top}px`;
  };
  for (const lang of ["ar", "en"] as const) {
    page.container(lang).addEventListener("mouseup", () => setTimeout(update));
    page.container(lang).addEventListener("keyup", update);
    page.container(lang).addEventListener("touchend", () => setTimeout(update, 300));
  }
  document.addEventListener("selectionchange", () => {
    if (document.getSelection()?.isCollapsed) tools.hidden = true;
  });
  document.addEventListener(EDITING_EVENT, () => update());
}
