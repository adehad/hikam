import { z } from "zod";
import { ApiError, api } from "../../lib/api-client.ts";
import { EDITING_EVENT, isEditing } from "../edit-mode.ts";
import { flash } from "./base-text.ts";
import { icon, iconButton } from "./icons.ts";
import { inlineEdit, isInlineEditing } from "./inline-edit.ts";
import { el, type AphorismPage } from "./page.ts";

const SavedSchema = z.object({ note: z.string().nullable(), changed: z.boolean() });

/**
 * Click-to-edit for the translator's note in the margin, and an empty state
 * that adds one where the aphorism has an English translation but no note.
 */
export function initTranslatorNoteTools(page: AphorismPage): void {
  const section = document.querySelector<HTMLElement>("[data-translator-note]");
  const text = document.querySelector<HTMLElement>("[data-translator-note-text]");
  if (!section || !text) return;

  const heading = section.querySelector("h2");
  const head = el("div", "translator-note-head");
  heading?.replaceWith(head);
  if (heading) head.append(heading);
  const edit = iconButton("pencil", "Edit the translator's note", () => open(), "master-only");
  head.append(edit);

  const add = el("button", "add-note master-only");
  add.type = "button";
  add.innerHTML = `${icon("plus", 16)}<span>Add a translator's note</span>`;
  add.addEventListener("click", () => open());
  section.append(add);

  text.addEventListener("click", () => {
    if (isEditing() && !isInlineEditing() && document.getSelection()?.isCollapsed) open();
  });

  const sync = () => {
    const empty = page.texts.note === null || page.texts.en === null;
    section.classList.toggle("is-empty", empty);
    add.hidden = !empty;
    edit.hidden = empty;
    text.hidden = empty;
    section.hidden = page.texts.en === null || (empty && !isEditing());
  };
  document.addEventListener(EDITING_EVENT, sync);
  const previous = page.onRender;
  page.onRender = () => {
    previous();
    sync();
  };
  sync();

  const open = (): void => {
    if (page.texts.en === null) return;
    const current = page.texts.note;
    const host = current === null ? add : text;
    inlineEdit({
      host,
      place: (editor) => host.after(editor),
      value: current ?? "",
      label: "Translator's note",
      placeholder: "A note on the reading or the rendering",
      enterSaves: true,
      styleFrom: text,
      actions:
        current === null
          ? []
          : [{ icon: "trash", label: "Remove the note", run: (editor) => void save("", editor) }],
      save: (value, editor) => save(value, editor),
    });
  };

  const save = async (value: string, editor: { close: () => void; status: HTMLElement }) => {
    try {
      const saved = await api(`/hikam/${page.hikmahId}/translator-note`, SavedSchema, {
        method: "PUT",
        json: { note: value },
      });
      editor.close();
      page.texts.note = saved.note;
      page.renderTranslatorNote();
      sync();
      flash(page, saved.note === null ? "Translator's note removed." : "Translator's note saved.");
    } catch (error) {
      editor.status.textContent =
        error instanceof ApiError ? `Not saved: ${error.message}` : "Not saved.";
    }
  };
}
