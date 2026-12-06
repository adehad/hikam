import "../../styles/editor.css";
import type { Language } from "../../schema/anchor.ts";
import {
  EDITING_EVENT,
  EDIT_TOOLS,
  TOOL_EVENT,
  editSession,
  editTool,
  isEditing,
  setEditTool,
  type EditTool,
} from "../edit-mode.ts";
import { initBaseTextTools } from "./base-text.ts";
import type { ComposerOptions } from "./composer.ts";
import { icon, iconButton, toolbar, type IconName } from "./icons.ts";
import { isInlineEditing } from "./inline-edit.ts";
import { el, type AphorismPage } from "./page.ts";
import { lastPressWasTouch } from "./pointer.ts";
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

  initToolSwitch(page);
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

const TOOL: Record<EditTool, { icon: IconName; label: string }> = {
  annotate: { icon: "annotate", label: "Annotate" },
  text: { icon: "text", label: "Edit text" },
};

/**
 * The tool switch, beside the edit-mode pencil in the top bar so it stays in
 * reach on a phone however far the page scrolls.
 */
function initToolSwitch(page: AphorismPage): void {
  const group = el("div", "edit-tools master-only");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Editing tool");
  const buttons = EDIT_TOOLS.map((tool) => {
    const button = el("button", "icon-button quiet edit-tool");
    button.type = "button";
    button.setAttribute("aria-label", TOOL[tool].label);
    button.dataset["tip"] = TOOL[tool].label;
    button.innerHTML = icon(TOOL[tool].icon);
    button.addEventListener("click", () => setEditTool(tool));
    group.append(button);
    return { tool, button };
  });
  const sync = () => {
    for (const { tool, button } of buttons) {
      button.setAttribute("aria-pressed", String(tool === editTool()));
    }
  };
  document.addEventListener(TOOL_EVENT, sync);
  sync();
  const toggle = document.querySelector("[data-editor-toggle]");
  if (toggle) toggle.after(group);
  else page.masterTools.prepend(group);
}

function hint(): HTMLElement {
  const line = el("p", "master-hint master-only");
  const render = () => {
    const touch = matchMedia("(pointer: coarse)").matches;
    const select = touch ? "Press and hold a word" : "Select words";
    line.innerHTML =
      editTool() === "text"
        ? `<span>${icon("text", 14)} ${touch ? "Tap" : "Click"} the text to edit it</span>`
        : `<span>${icon("annotate", 14)} ${select} to start a ḥāshiya</span>`;
  };
  document.addEventListener(TOOL_EVENT, render);
  render();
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

/** How long a selection must stay unchanged before the toolbar follows it. */
const SETTLE_MS = 250;

/**
 * A small toolbar for a selection in either text: annotate it, or annotate it
 * together with the matching words in the other language. Beside the
 * selection for a mouse; docked at the foot of the screen for touch, clear of
 * the browser's own selection menu and handles.
 */
function initSelection(
  page: AphorismPage,
  annotate: (selected: Selected, pair: boolean) => void,
): void {
  const tools = toolbar("Annotate the selection", "selection-tools");
  tools.hidden = true;
  // Touch selections change through the browser's handles, which fire no
  // events on the page, so the toolbar keeps the selection it was shown for.
  let shown: Selected | null = null;
  let pressing = false;
  const hide = () => {
    tools.hidden = true;
    shown = null;
  };
  const run = (pair: boolean) => {
    const selected = selectionIn(page) ?? shown;
    pressing = false;
    hide();
    if (selected) annotate(selected, pair);
  };
  const single = labelledButton("annotate", "Annotate", () => run(false), "primary");
  const paired = labelledButton("pair", "Pair", () => run(true));
  tools.append(single, paired);
  // Keep the text selected while the pointer presses a tool.
  tools.addEventListener("mousedown", (event) => event.preventDefault());
  tools.addEventListener("pointerdown", () => {
    pressing = true;
  });
  page.folio.append(tools);

  const update = () => {
    const selected =
      isEditing() && editTool() === "annotate" && !isInlineEditing() ? selectionIn(page) : null;
    if (selected && pairListener) {
      pairListener(selected);
      hide();
      return;
    }
    if (!selected) {
      hide();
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
    shown = selected;
    tools.hidden = false;
    const docked = lastPressWasTouch();
    tools.classList.toggle("is-docked", docked);
    void import("./composer.ts");
    if (docked) {
      tools.style.removeProperty("left");
      tools.style.removeProperty("top");
      return;
    }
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

  let mouseDown = false;
  let settle = 0;
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") mouseDown = true;
    if (!(event.target instanceof Node && tools.contains(event.target))) pressing = false;
  });
  document.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "mouse") return;
    mouseDown = false;
    setTimeout(update);
  });
  document.addEventListener("selectionchange", () => {
    clearTimeout(settle);
    if (pressing) return;
    if (document.getSelection()?.isCollapsed) {
      hide();
      return;
    }
    // A mouse drag is finished on release; keyboard and touch selections once they settle.
    if (!mouseDown) settle = window.setTimeout(update, SETTLE_MS);
  });
  document.addEventListener(EDITING_EVENT, () => update());
  document.addEventListener(TOOL_EVENT, () => update());
}

/** An icon button whose short name shows beside the icon where the toolbar is docked. */
function labelledButton(
  name: IconName,
  text: string,
  onClick: () => void,
  className = "",
): HTMLButtonElement {
  const button = iconButton(name, text, onClick, className);
  button.append(el("span", "tool-name", text));
  return button;
}
