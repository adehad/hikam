import { z } from "zod";
import { ApiError, RevisionHistorySchema, api } from "../../lib/api-client.ts";
import type { Language } from "../../schema/anchor.ts";
import { el, textButton, type AphorismPage } from "./page.ts";

const LANG_NAME: Record<Language, string> = { ar: "Arabic", en: "English" };
const SavedSchema = z.object({ id: z.number().optional(), changed: z.boolean() });

/**
 * Edit buttons for the base text. Each save is a new D1 revision; commentary
 * anchors re-attach to the new text by quote, so notes survive rewording.
 */
export function initBaseTextTools(page: AphorismPage): void {
  const row = el("div", "master-row");
  for (const lang of ["ar", "en"] as const) {
    const label = () => `${page.text(lang) === null ? "Add" : "Edit"} ${LANG_NAME[lang]}`;
    const button = textButton(label(), () => openEditor(page, lang));
    button.dataset["editText"] = lang;
    row.append(button);
    const previous = page.onRender;
    page.onRender = () => {
      previous();
      button.textContent = label();
    };
  }
  page.masterTools.append(row);
}

function openEditor(page: AphorismPage, lang: Language): void {
  const block = page.container(lang).closest<HTMLElement>("[data-base]");
  if (!block || block.parentElement?.querySelector(`[data-text-editor="${lang}"]`)) return;
  const pending =
    lang === "en" ? document.querySelector<HTMLElement>("[data-english-pending]") : null;
  const wasHidden = block.hidden;

  const form = el("form", "text-editor");
  form.dataset["textEditor"] = lang;
  const text = el("textarea", "text-editor-text");
  text.value = page.text(lang) ?? "";
  text.setAttribute("aria-label", `${LANG_NAME[lang]} text of aphorism ${page.number}`);
  if (lang === "ar") {
    text.lang = "ar";
    text.dir = "rtl";
  }
  text.addEventListener("input", () => fitToContent(text));
  form.append(text);

  let translator: HTMLInputElement | null = null;
  if (lang === "en") {
    translator = el("input");
    translator.type = "text";
    translator.value = page.texts.translator ?? "";
    form.append(labelled("Translator", translator));
  }
  const note = el("input");
  note.type = "text";
  note.placeholder = "What changed and why (optional)";
  form.append(labelled("Note", note));

  const status = el("p", "composer-status");
  status.setAttribute("role", "status");
  const history = el("details", "text-history");
  const summary = el("summary", "", "Earlier versions");
  history.append(summary);
  history.addEventListener("toggle", () => {
    if (history.open && history.childElementCount === 1)
      void loadHistory(page, lang, history, text);
  });

  const actions = el("div", "popover-actions");
  const cancel = textButton("Cancel", () => finish());
  const save = el("button", "text-button primary", "Save text");
  save.type = "submit";
  actions.append(cancel, save);
  form.append(status, history, actions);

  block.hidden = true;
  if (pending) pending.hidden = true;
  block.after(form);
  fitToContent(text);
  text.focus();

  function finish(): void {
    form.remove();
    block!.hidden = wasHidden;
    if (pending) pending.hidden = page.text("en") !== null;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    save.disabled = true;
    status.textContent = "Saving…";
    try {
      const result = await api(`/hikam/${page.hikmahId}/text/${lang}`, SavedSchema, {
        method: "POST",
        json: {
          text: text.value,
          translator: translator?.value.trim() || null,
          note: note.value.trim() || null,
        },
      });
      finish();
      await page.load();
      const lost = page.notes.filter((n) => n.spans.some((s) => s.range === null)).length;
      const message = result.changed ? "Text saved." : "No change to save.";
      flash(
        page,
        lost === 0
          ? message
          : `${message} ${lost} note${lost === 1 ? "" : "s"} no longer match the text and need re-anchoring.`,
      );
    } catch (error) {
      status.textContent = error instanceof ApiError ? `Not saved: ${error.message}` : "Not saved.";
      save.disabled = false;
    }
  });
  form.addEventListener("keydown", (event) => {
    if (event.key === "Escape") finish();
  });
}

const sizesToContent = CSS.supports("field-sizing", "content");

/** Grows the textarea to fit its text where the browser lacks CSS field-sizing. */
function fitToContent(text: HTMLTextAreaElement): void {
  if (sizesToContent) return;
  text.style.height = "auto";
  text.style.height = `${text.scrollHeight + text.offsetHeight - text.clientHeight}px`;
}

async function loadHistory(
  page: AphorismPage,
  lang: Language,
  history: HTMLDetailsElement,
  text: HTMLTextAreaElement,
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
          text.value = revision.text;
          fitToContent(text);
          text.focus();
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

function flash(page: AphorismPage, message: string): void {
  let status = page.masterTools.querySelector<HTMLElement>("[data-master-status]");
  if (!status) {
    status = el("p", "composer-status");
    status.dataset["masterStatus"] = "";
    status.setAttribute("role", "status");
    page.masterTools.append(status);
  }
  status.textContent = message;
}
