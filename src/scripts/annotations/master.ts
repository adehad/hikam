import "../../styles/editor.css";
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
import { workById } from "../../lib/commentary/works.ts";
import { initBaseTextTools } from "./base-text.ts";
import type { ComposerOptions } from "./composer.ts";
import type { ProseOptions } from "./prose-composer.ts";
import { initDraft } from "./draft.ts";
import { icon, iconButton, type IconName } from "./icons.ts";
import { isInlineEditing } from "./inline-edit.ts";
import { trackKeyboardInset } from "./keyboard.ts";
import { el, type AphorismPage } from "./page.ts";
import { segmentMoves } from "./reorder.ts";
import { initReviewFlag } from "./review.ts";
import { initTranslatorNoteTools } from "./translator-note.ts";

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

  const openProse = async (options: ProseOptions) => {
    const composer = await import("./prose-composer.ts");
    composer.openProseComposer(page, options);
  };
  page.workActions = (workId) =>
    isEditing()
      ? [iconButton("plus", "Add prose", () => openProse({ workId }), "master-only")]
      : [];
  const moves = segmentMoves(page);
  page.segmentActions = (segment) => {
    if (!isEditing()) return [];
    const actions = moves(segment);
    if (segment.kind === "prose") {
      actions.push(
        iconButton(
          "pencil",
          "Edit prose",
          () => openProse({ workId: segment.workId, segment }),
          "master-only",
        ),
      );
    }
    return actions;
  };
  page.renderWorks();

  trackKeyboardInset();
  initToolSwitch(page);
  page.masterTools.append(hint());
  initDraft(page, (options) => void openComposer(options));
  initBaseTextTools(page);
  initTranslatorNoteTools(page);
  initEmptyState(page);
  document.addEventListener(EDITING_EVENT, () => {
    if (page.openId !== null) page.openNote(page.openId, { focus: false });
    page.renderWorks();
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
  const message = el("p");
  empty.innerHTML = icon("annotate", 20);
  empty.append(message);
  page.panel.parentElement?.append(empty);
  const sync = () => {
    const name = workById(page.noteWork)?.commentator.shortName;
    const none = name === undefined ? "No ḥawāshī yet" : `No notes of ${name} yet`;
    message.textContent = `${none}. Select words in the Arabic or the English to write one.`;
    empty.hidden = page.notes.length > 0;
  };
  const previous = page.onRender;
  page.onRender = () => {
    previous();
    sync();
  };
  sync();
}
