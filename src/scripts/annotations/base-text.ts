import { z } from "zod";
import { ApiError, RevisionHistorySchema, api } from "../../lib/api-client.ts";
import type { Language } from "../../schema/anchor.ts";
import { isEditing } from "../edit-mode.ts";
import { iconButton } from "./icons.ts";
import { inlineEdit, isInlineEditing, type InlineEditor } from "./inline-edit.ts";
import { el, textButton, type AphorismPage } from "./page.ts";
import { lastPressWasTouch } from "./pointer.ts";
import { offsetOf } from "./text-offsets.ts";

const LANG_NAME: Record<Language, string> = { ar: "Arabic", en: "English" };
const SavedSchema = z.object({ id: z.number().optional(), changed: z.boolean() });

/**
 * A second click within this time makes a double-click, which selects a word
 * to annotate rather than opening the editor.
 */
const DOUBLE_CLICK_MS = 260;

/**
 * Click-to-edit for the base text. Each save is a new D1 revision; commentary
 * anchors re-attach to the new text by quote, so notes survive rewording.
 */
export function initBaseTextTools(page: AphorismPage): void {
  for (const lang of ["ar", "en"] as const) {
    const container = page.container(lang);
    const block = container.closest<HTMLElement>("[data-base]");
    block?.prepend(
      iconButton(
        "pencil",
        `Edit the ${LANG_NAME[lang]}`,
        () => openEditor(page, lang),
        "base-edit master-only",
      ),
    );

    let pending = 0;
    // A press that starts on a selection only clears it.
    let dismissing = false;
    container.addEventListener("pointerdown", () => {
      dismissing = !(document.getSelection()?.isCollapsed ?? true);
    });
    container.addEventListener("click", (event) => {
      clearTimeout(pending);
      if (!isEditing() || isInlineEditing() || event.detail > 1 || dismissing) return;
      if (event.target instanceof Element && event.target.closest(".note-marker")) return;
      if (!document.getSelection()?.isCollapsed) return;
      if (page.notesAt(event.clientX, event.clientY).length > 0) return;
      const caret = caretOffset(container, event.clientX, event.clientY);
      // Touch selects with a long press, not a double tap, so a tap opens the
      // editor at once: iOS shows the keyboard only for focus inside the tap.
      if (lastPressWasTouch()) {
        openEditor(page, lang, caret);
        return;
      }
      pending = window.setTimeout(() => {
        if (document.getSelection()?.isCollapsed ?? true) openEditor(page, lang, caret);
      }, DOUBLE_CLICK_MS);
    });
  }

  const pending = document.querySelector<HTMLElement>("[data-english-pending]");
  pending?.append(
    iconButton("plus", "Add the English translation", () => openEditor(page, "en"), "master-only"),
  );
}

/** Base-text offset under the pointer, so the editor opens with the caret where you clicked. */
function caretOffset(container: HTMLElement, x: number, y: number): number | undefined {
  const position = document.caretPositionFromPoint?.(x, y);
  if (position) return offsetOf(container, position.offsetNode, position.offset) ?? undefined;
  const range = document.caretRangeFromPoint?.(x, y);
  if (range) return offsetOf(container, range.startContainer, range.startOffset) ?? undefined;
  return undefined;
}

function openEditor(page: AphorismPage, lang: Language, caret?: number): void {
  const container = page.container(lang);
  const block = container.closest<HTMLElement>("[data-base]");
  if (!block) return;
  const pending =
    lang === "en" ? document.querySelector<HTMLElement>("[data-english-pending]") : null;
  const adding = page.text(lang) === null;
  block.hidden = false;
  if (pending) pending.hidden = true;

  const details = { translator: page.texts.translator ?? "", note: "" };
  inlineEdit({
    host: container,
    value: page.text(lang) ?? "",
    label: `${LANG_NAME[lang]} text of aphorism ${page.number}`,
    styleFrom: container,
    lang,
    ...(caret === undefined ? {} : { caret }),
    ...(adding ? { placeholder: "The English translation" } : {}),
    actions: [
      {
        icon: "details",
        label:
          lang === "en"
            ? "Translator, change note and earlier versions"
            : "Change note and earlier versions",
        run: (editor) => toggleDetails(page, lang, editor, details),
      },
    ],
    onClose: () => {
      block.hidden = page.text(lang) === null;
      if (pending) pending.hidden = page.text("en") !== null;
    },
    save: async (value, editor) => {
      try {
        const result = await api(`/hikam/${page.hikmahId}/text/${lang}`, SavedSchema, {
          method: "POST",
          json: {
            text: value,
            translator: lang === "en" ? details.translator.trim() || null : null,
            note: details.note.trim() || null,
          },
        });
        editor.close();
        await page.load();
        const lost = page.notes.filter((n) => n.spans.some((s) => s.range === null)).length;
        const message = result.changed ? "Text saved." : "No change to save.";
        if (lost === 0) flash(page, message);
        else {
          const notes = `${lost} note${lost === 1 ? "" : "s"} no longer match the text and need re-anchoring.`;
          flash(page, `${message} ${notes}`, { persist: true });
        }
      } catch (error) {
        editor.status.textContent =
          error instanceof ApiError ? `Not saved: ${error.message}` : "Not saved.";
      }
    },
  });
}

function toggleDetails(
  page: AphorismPage,
  lang: Language,
  editor: InlineEditor,
  details: { translator: string; note: string },
): void {
  const { extra } = editor;
  if (extra.childElementCount > 0) {
    extra.hidden = !extra.hidden;
    if (!extra.hidden) extra.querySelector<HTMLElement>("input")?.focus();
    return;
  }
  if (lang === "en") {
    const translator = textInput(details.translator, (v) => (details.translator = v));
    extra.append(labelled("Translator", translator));
  }
  const note = textInput(details.note, (v) => (details.note = v));
  note.placeholder = "What changed and why (optional)";
  extra.append(labelled("Change note", note));
  const history = el("details", "text-history");
  history.append(el("summary", "", "Earlier versions"));
  history.addEventListener("toggle", () => {
    if (history.open && history.childElementCount === 1) {
      void loadHistory(page, lang, history, editor.field);
    }
  });
  extra.append(history);
  extra.hidden = false;
  extra.querySelector<HTMLElement>("input")?.focus();
}

function textInput(value: string, onInput: (value: string) => void): HTMLInputElement {
  const input = el("input");
  input.type = "text";
  input.value = value;
  input.addEventListener("input", () => onInput(input.value));
  return input;
}

async function loadHistory(
  page: AphorismPage,
  lang: Language,
  history: HTMLDetailsElement,
  field: HTMLTextAreaElement,
): Promise<void> {
  try {
    const { revisions } = await api(
      `/hikam/${page.hikmahId}/text/${lang}/history`,
      RevisionHistorySchema,
    );
    const list = el("ol", "revision-list");
    if (revisions.length === 0) list.append(el("li", "", "Only the repository text so far."));
    for (const revision of revisions) {
      const item = el("li");
      const when = new Date(revision.createdAt * 1000).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      });
      item.append(el("span", "revision-when", when));
      if (revision.note) item.append(el("span", "revision-note", revision.note));
      const preview = el("span", "revision-text", revision.text);
      if (lang === "ar") preview.lang = "ar";
      item.append(
        preview,
        textButton("Use this text", () => {
          field.value = revision.text;
          field.dispatchEvent(new Event("input"));
          field.focus();
        }),
      );
      list.append(item);
    }
    history.append(list);
  } catch {
    history.append(el("p", "", "History could not be loaded."));
  }
}

function labelled(label: string, input: HTMLElement): HTMLLabelElement {
  const wrapper = el("label", "field");
  wrapper.append(el("span", "", label), input);
  return wrapper;
}

const FLASH_MS = 4000;
let flashTimer = 0;

/**
 * A status line under the editor tools for the outcome of a save. It fades
 * after a few seconds, unless `persist` keeps a message that asks for action.
 */
export function flash(page: AphorismPage, message: string, { persist = false } = {}): void {
  let status = page.masterTools.querySelector<HTMLElement>("[data-master-status]");
  if (!status) {
    status = el("p", "composer-status");
    status.dataset["masterStatus"] = "";
    status.setAttribute("role", "status");
    page.masterTools.append(status);
  }
  const line = status;
  // The status stands in for the hint, so it keeps the hint's height.
  const hint = page.masterTools.querySelector<HTMLElement>(".master-hint");
  if (hint && hint.offsetHeight > 0) line.style.minHeight = `${hint.offsetHeight}px`;
  clearTimeout(flashTimer);
  line.classList.remove("is-fading");
  line.textContent = message;
  if (persist) return;
  const clear = () => {
    line.classList.remove("is-fading");
    line.textContent = "";
  };
  flashTimer = window.setTimeout(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clear();
      return;
    }
    line.classList.add("is-fading");
    line.addEventListener(
      "transitionend",
      () => {
        if (line.classList.contains("is-fading")) clear();
      },
      { once: true },
    );
  }, FLASH_MS);
}
