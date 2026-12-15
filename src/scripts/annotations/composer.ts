import { Editor, type JSONContent } from "@tiptap/core";
import { createAnchor } from "../../lib/anchors/anchor.ts";
import { ApiError, GlossaryResponseSchema, api, type GlossaryEntry } from "../../lib/api-client.ts";
import { foldLatin } from "../../lib/text/latin.ts";
import { safeHref } from "../../lib/commentary/render.ts";
import { SURAHS } from "../../lib/quran/surahs.ts";
import { renderQuranVerse } from "../../lib/quran/verse.ts";
import type { Anchor, Language } from "../../schema/anchor.ts";
import {
  CommentaryDocSchema,
  QuranVerseAttrsSchema,
  type QuranVerseAttrs,
} from "../../schema/commentary-doc.ts";
import { z } from "zod";
import { commentaryExtensions } from "./extensions.ts";
import { capturePairSelection } from "./draft.ts";
import { icon, iconButton, toolbar as toolbarElement, type IconName } from "./icons.ts";
import { el, textButton, type AphorismPage, type Note } from "./page.ts";
import { rangeFromOffsets } from "./text-offsets.ts";
import { workById } from "../../lib/commentary/works.ts";

/**
 * A new note on the draft's anchors, or an existing note. `onDone` hands the
 * anchors back when the composer closes, whether or not the note was published.
 */
export type ComposerOptions =
  | { anchors: Anchor[]; onDone: (published: boolean, anchors: Anchor[]) => void }
  | { note: Note };

const LANG_NAME: Record<Language, string> = { ar: "Arabic", en: "English" };
export const SAVE_KEYS = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘↵" : "Ctrl+Enter";
export const SavedSchema = z.object({ id: z.string() });

let current: { editor: Editor; done: (published: boolean) => void } | null = null;

/** The commentary editor in the margin, for a new note on the draft's anchors or an existing note. */
export function openComposer(page: AphorismPage, options: ComposerOptions): void {
  if (current) {
    current.editor.destroy();
    current.done(false);
  }
  const existing = "note" in options ? options.note : null;
  const anchors = new Map<Language, Anchor>();
  const initial = "note" in options ? options.note.commentary.anchors : options.anchors;
  for (const anchor of initial) anchors.set(anchor.lang, anchor);
  const done = (published: boolean) => {
    if ("onDone" in options) options.onDone(published, [...anchors.values()]);
  };

  const workId = existing?.commentary.workId ?? page.noteWork;
  const name = workById(workId)?.commentator.shortName;
  const noun = name === undefined ? "ḥāshiya" : `note of ${name}`;
  const title = existing ? `Edit ${noun} ${existing.number}` : `New ${noun}`;
  const firstRange = () => {
    const first = [...anchors.values()][0];
    return first ? draftRange(page, first) : null;
  };
  const panel = page.showPanel(firstRange(), title);
  page.openId = null;

  const head = el("div", "h-kind");
  const tag = el("span", "tag", title);
  head.append(tag);

  const anchorList = el("div", "composer-anchors");
  const status = el("p", "composer-status");
  status.setAttribute("role", "status");

  const toolbar = toolbarElement("Formatting", "composer-toolbar");
  const popover = el("div", "composer-popover");
  popover.hidden = true;
  const surface = el("div", "composer-surface");

  const foot = el("div", "inline-editor-foot");
  const actions = toolbarElement(title, "inline-editor-bar");
  const save = iconButton("check", existing ? "Save" : "Publish", () => submit(), "primary");
  actions.append(
    save,
    iconButton("close", "Cancel", () => cancel()),
  );
  if (existing) actions.append(iconButton("trash", "Delete", () => remove(), "danger"));
  foot.append(actions, el("span", "inline-editor-hint", `${SAVE_KEYS} to save · Esc to cancel`));

  panel.append(head, anchorList, toolbar, popover, surface, status, foot);

  const editor = new Editor({
    element: surface,
    extensions: commentaryExtensions,
    content: existing ? (existing.commentary.body as JSONContent) : "",
    editorProps: {
      attributes: {
        class: "commentary composer-editor",
        "aria-label": "Commentary",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
  });
  current = { editor, done };
  let dirty = false;
  let armedCancel = false;
  editor.on("update", () => {
    dirty = true;
    armedCancel = false;
  });
  surface.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void submit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    }
  });

  const startPair = (lang: Language) => {
    status.textContent = `Select the matching words in the ${LANG_NAME[lang]} text.`;
    capturePairSelection((selected) => {
      if (selected.lang !== lang) return;
      const text = page.text(lang);
      if (text === null) return;
      anchors.set(lang, createAnchor(text, lang, selected.start, selected.end));
      capturePairSelection(null);
      document.getSelection()?.removeAllRanges();
      status.textContent = "";
      dirty = true;
      renderAnchors();
      editor.commands.focus("end");
    });
  };

  const renderAnchors = () => {
    anchorList.replaceChildren();
    const pairRows: HTMLElement[] = [];
    for (const lang of ["ar", "en"] as const) {
      const anchor = anchors.get(lang);
      const row = el("div", "composer-anchor");
      if (anchor) {
        const quote = el("span", "quote", anchor.quote.exact);
        if (lang === "ar") {
          quote.lang = "ar";
          quote.dir = "rtl";
        }
        row.append(el("span", "lang", LANG_NAME[lang]), quote);
        if (anchors.size === 2)
          row.append(
            iconButton("close", `Unpair the ${LANG_NAME[lang]}`, () => {
              anchors.delete(lang);
              dirty = true;
              renderAnchors();
            }),
          );
      } else if (page.text(lang) !== null) {
        const pair = el("button", "add-pair");
        pair.type = "button";
        pair.innerHTML = `${icon("pair", 16)}<span>Pair with the ${LANG_NAME[lang]}</span>`;
        pair.addEventListener("click", () => startPair(lang));
        row.append(pair);
        pairRows.push(row);
        continue;
      }
      if (row.childElementCount > 0) anchorList.append(row);
    }
    anchorList.append(...pairRows);
    page.setDraft([...anchors.values()].flatMap((a) => draftRange(page, a) ?? []));
  };
  renderAnchors();

  buildToolbar(toolbar, editor, popover);
  editor.commands.focus("end");

  function cancel(): void {
    if (dirty && !armedCancel) {
      armedCancel = true;
      status.textContent = "Unsaved changes. Cancel again to discard them.";
      editor.commands.focus();
      return;
    }
    close();
  }

  function close(): void {
    capturePairSelection(null);
    page.setDraft([]);
    editor.destroy();
    current = null;
    if (existing) page.openNote(existing.commentary.id, { focus: true });
    else page.closePanel();
    done(false);
  }

  async function submit(): Promise<void> {
    const body = CommentaryDocSchema.safeParse(withoutTrailingEmpty(editor.getJSON()));
    if (!body.success) {
      status.textContent = "The commentary contains something that cannot be saved.";
      return;
    }
    if (editor.isEmpty) {
      status.textContent = "Write the commentary first.";
      return;
    }
    const payload = {
      hikmahId: page.hikmahId,
      workId,
      kind: "note",
      anchors: [...anchors.values()].toSorted((a, b) => a.lang.localeCompare(b.lang)),
      body: body.data,
    };
    if (save.getAttribute("aria-disabled") === "true") return;
    save.setAttribute("aria-disabled", "true");
    status.textContent = "Saving…";
    try {
      const saved = existing
        ? await api(`/commentaries/${existing.commentary.id}`, SavedSchema, {
            method: "PUT",
            json: payload,
          })
        : await api("/commentaries", SavedSchema, { method: "POST", json: payload });
      capturePairSelection(null);
      page.setDraft([]);
      editor.destroy();
      current = null;
      done(true);
      await page.load();
      page.openNote(saved.id);
    } catch (error) {
      status.textContent = error instanceof ApiError ? `Not saved: ${error.message}` : "Not saved.";
      save.removeAttribute("aria-disabled");
    }
  }

  async function remove(): Promise<void> {
    if (!existing || !confirm(`Delete ${noun} ${existing.number}?`)) return;
    try {
      await api(`/commentaries/${existing.commentary.id}`, z.null(), { method: "DELETE" });
      capturePairSelection(null);
      page.setDraft([]);
      editor.destroy();
      current = null;
      page.closePanel();
      await page.load();
    } catch (error) {
      status.textContent =
        error instanceof ApiError ? `Not deleted: ${error.message}` : "Not deleted.";
    }
  }
}

export function withoutTrailingEmpty(doc: JSONContent): JSONContent {
  const content = [...(doc.content ?? [])];
  while (content.length > 0) {
    const last = content.at(-1);
    if (last?.type !== "paragraph" || (last.content?.length ?? 0) > 0) break;
    content.pop();
  }
  return { ...doc, content };
}

function draftRange(page: AphorismPage, anchor: Anchor): Range | null {
  return rangeFromOffsets(page.container(anchor.lang), anchor.position.start, anchor.position.end);
}

type Tool = {
  /** A glyph drawn as text, where there is no icon. */
  label: string;
  icon?: IconName;
  title: string;
  active?: (editor: Editor) => boolean;
  run: (editor: Editor, popover: HTMLElement) => void;
  className?: string;
};

const TOOLS: Tool[] = [
  {
    label: "B",
    title: "Bold",
    className: "tool-bold",
    active: (e) => e.isActive("bold"),
    run: (e) => e.chain().focus().toggleBold().run(),
  },
  {
    label: "I",
    title: "Italic",
    className: "tool-italic",
    active: (e) => e.isActive("italic"),
    run: (e) => e.chain().focus().toggleItalic().run(),
  },
  {
    label: "",
    icon: "link",
    title: "Link",
    active: (e) => e.isActive("link"),
    run: (e, popover) => showLinkForm(e, popover),
  },
  {
    label: "ع",
    title: "Arabic run",
    className: "tool-arabic",
    active: (e) => e.isActive("arabic"),
    run: (e) => e.chain().focus().toggleMark("arabic").run(),
  },
  {
    label: "En",
    title: "English run",
    className: "tool-english",
    active: (e) => e.isActive("english"),
    run: (e) => e.chain().focus().toggleMark("english").run(),
  },
  {
    label: "",
    icon: "term",
    title: "Glossary term",
    active: (e) => e.isActive("term"),
    run: (e, popover) => void showTermPicker(e, popover),
  },
  {
    label: "",
    icon: "quote",
    title: "Quotation",
    active: (e) => e.isActive("blockquote"),
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    label: "",
    icon: "verse",
    title: "Insert a Qur'an verse",
    run: (e, popover) => showVersePicker(e, popover),
  },
];

export function buildToolbar(toolbar: HTMLElement, editor: Editor, popover: HTMLElement): void {
  const buttons = TOOLS.map((tool) => {
    const button = el("button", `tool ${tool.className ?? ""}`.trim(), tool.label);
    button.type = "button";
    button.title = tool.title;
    button.setAttribute("aria-label", tool.title);
    if (tool.icon) button.innerHTML = icon(tool.icon);
    if (tool.className === "tool-arabic") button.lang = "ar";
    button.addEventListener("mousedown", (event) => event.preventDefault());
    button.addEventListener("click", () => tool.run(editor, popover));
    toolbar.append(button);
    return { tool, button };
  });
  const sync = () => {
    for (const { tool, button } of buttons) {
      if (tool.active) button.setAttribute("aria-pressed", String(tool.active(editor)));
    }
  };
  editor.on("transaction", sync);
  sync();
}

function openPopover(popover: HTMLElement, label: string, ...children: HTMLElement[]): void {
  popover.replaceChildren(el("p", "popover-title", label), ...children);
  popover.hidden = false;
  popover.querySelector<HTMLElement>("input, select")?.focus();
}

function closePopover(popover: HTMLElement, editor: Editor): void {
  popover.hidden = true;
  popover.replaceChildren();
  editor.commands.focus();
}

function field(
  label: string,
  control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
): HTMLLabelElement {
  const wrapper = el("label", "field");
  wrapper.append(el("span", "", label), control);
  return wrapper;
}

function input(type: string, value = ""): HTMLInputElement {
  const node = el("input");
  node.type = type;
  node.value = value;
  return node;
}

function showLinkForm(editor: Editor, popover: HTMLElement): void {
  const href = input("url", String(editor.getAttributes("link")["href"] ?? ""));
  href.placeholder = "https://";
  const error = el("span", "popover-error");
  const apply = textButton(
    "Apply",
    () => {
      if (href.value.trim() === "") {
        editor.chain().focus().extendMarkRange("link").unsetLink().run();
        closePopover(popover, editor);
        return;
      }
      const safe = safeHref(href.value);
      if (safe === null) {
        error.textContent = "Use an https:// address or a path on this site.";
        return;
      }
      editor.chain().focus().extendMarkRange("link").setLink({ href: safe }).run();
      closePopover(popover, editor);
    },
    "primary",
  );
  const remove = textButton("Remove link", () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    closePopover(popover, editor);
  });
  const cancel = textButton("Cancel", () => closePopover(popover, editor));
  const row = el("div", "popover-actions");
  row.append(cancel, remove, apply);
  openPopover(popover, "Link", field("Address", href), error, row);
  href.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      apply.click();
    }
    if (event.key === "Escape") closePopover(popover, editor);
  });
}

/** The repository's slug convention: the folded transliteration without the article. */
export function slugify(transliteration: string): string {
  return foldLatin(transliteration)
    .replace(/^al-/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function showTermPicker(editor: Editor, popover: HTMLElement): Promise<void> {
  const { from, to } = editor.state.selection;
  const selectedText = editor.state.doc.textBetween(from, to, " ").trim();
  const search = input("search", selectedText);
  search.placeholder = "Find or create a term";
  search.setAttribute("role", "combobox");
  search.setAttribute("aria-expanded", "true");
  const list = el("ul", "term-list");
  list.id = "term-options";
  list.setAttribute("role", "listbox");
  search.setAttribute("aria-controls", list.id);
  const error = el("span", "popover-error");
  openPopover(popover, "Glossary term", search, list, error);

  let terms: GlossaryEntry[] = [];
  try {
    terms = (await api("/glossary", GlossaryResponseSchema)).terms;
  } catch {
    error.textContent = "The glossary could not be loaded.";
  }

  const apply = (term: { slug: string; rendering: string }) => {
    const chain = editor.chain().focus();
    if (from === to) {
      chain
        .insertContent({
          type: "text",
          text: term.rendering,
          marks: [{ type: "term", attrs: { slug: term.slug } }],
        })
        .run();
    } else {
      chain.setTextSelection({ from, to }).setMark("term", { slug: term.slug }).run();
    }
    closePopover(popover, editor);
  };

  const showCreate = (name: string) => {
    const transliteration = input("text", name);
    const arabic = input("text");
    arabic.lang = "ar";
    arabic.dir = "rtl";
    const rendering = input("text", selectedText);
    const note = el("textarea");
    note.rows = 2;
    const create = textButton(
      "Create and link",
      async () => {
        const base = slugify(transliteration.value);
        if (base === "" || arabic.value.trim() === "" || rendering.value.trim() === "") {
          error.textContent = "Transliteration, Arabic and rendering are all needed.";
          return;
        }
        const taken = new Set(terms.map((t) => t.slug));
        let slug = base;
        for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
        const term = {
          arabic: arabic.value.trim(),
          transliteration: transliteration.value.trim(),
          rendering: rendering.value.trim(),
          ...(note.value.trim() === "" ? {} : { note: note.value.trim() }),
        };
        try {
          await api(`/glossary/${slug}`, z.object({ slug: z.string() }), {
            method: "PUT",
            json: term,
          });
          apply({ slug, rendering: term.rendering });
        } catch (err) {
          error.textContent = err instanceof ApiError ? err.message : "The term was not created.";
        }
      },
      "primary",
    );
    const row = el("div", "popover-actions");
    row.append(
      textButton("Back", () => void showTermPicker(editor, popover)),
      create,
    );
    openPopover(
      popover,
      "New glossary term",
      field("Transliteration", transliteration),
      field("Arabic", arabic),
      field("English rendering", rendering),
      field("Note (optional)", note),
      error,
      row,
    );
  };

  const renderList = () => {
    const query = search.value.trim().toLowerCase();
    const folded = slugify(query);
    const matches = terms.filter(
      (t) =>
        query === "" ||
        foldLatin(t.transliteration).includes(foldLatin(query)) ||
        t.rendering.toLowerCase().includes(query) ||
        t.slug.includes(folded) ||
        (t.arabic ?? "").includes(search.value.trim()),
    );
    list.replaceChildren(
      ...matches.slice(0, 8).map((t) => {
        const item = el("li");
        const button = el("button", "term-option");
        button.type = "button";
        button.setAttribute("role", "option");
        button.append(el("span", "", `${t.transliteration} · ${t.rendering}`));
        if (t.arabic) {
          const ar = el("span", "term-ar", t.arabic);
          ar.lang = "ar";
          button.append(ar);
        }
        button.addEventListener("click", () => apply(t));
        item.append(button);
        return item;
      }),
    );
    if (query !== "" && !terms.some((t) => foldLatin(t.transliteration) === foldLatin(query))) {
      const item = el("li");
      const create = el("button", "term-option create");
      create.type = "button";
      create.setAttribute("role", "option");
      create.textContent = `Create “${search.value.trim()}”`;
      create.addEventListener("click", () => showCreate(search.value.trim()));
      item.append(create);
      list.append(item);
    }
  };
  search.addEventListener("input", renderList);
  search.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePopover(popover, editor);
    if (event.key === "Enter") {
      event.preventDefault();
      list.querySelector<HTMLButtonElement>("button")?.click();
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      list.querySelector<HTMLButtonElement>("button")?.focus();
    }
  });
  list.addEventListener("keydown", (event) => {
    const buttons = [...list.querySelectorAll<HTMLButtonElement>("button")];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown") buttons[Math.min(at + 1, buttons.length - 1)]?.focus();
    if (event.key === "ArrowUp") (at <= 0 ? search : buttons[at - 1])?.focus();
    if (event.key === "Escape") closePopover(popover, editor);
  });
  renderList();
}

const SurahFileSchema = z.object({ surah: z.int(), verses: z.array(z.string()) });
const surahCache = new Map<number, Promise<string[]>>();

function surahVerses(surah: number): Promise<string[]> {
  let verses = surahCache.get(surah);
  if (!verses) {
    verses = fetch(`/quran/${surah}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => SurahFileSchema.parse(json).verses);
    surahCache.set(surah, verses);
    verses.catch(() => surahCache.delete(surah));
  }
  return verses;
}

function showVersePicker(editor: Editor, popover: HTMLElement): void {
  const surah = el("select");
  SURAHS.forEach((s, i) => {
    const option = el("option", "", `${i + 1}. ${s.name}`);
    option.value = String(i + 1);
    surah.append(option);
  });
  const from = input("number", "1");
  const to = input("number", "1");
  for (const n of [from, to]) {
    n.min = "1";
    n.inputMode = "numeric";
  }
  const translation = el("textarea");
  translation.rows = 2;
  const preview = el("div", "verse-preview");
  const error = el("span", "popover-error");
  let attrs: QuranVerseAttrs | null = null;

  const refresh = async () => {
    const number = Number(surah.value);
    const count = SURAHS[number - 1]?.ayahs ?? 1;
    from.max = to.max = String(count);
    const start = Math.min(Math.max(1, Number(from.value) || 1), count);
    const end = Math.min(Math.max(start, Number(to.value) || start), count);
    error.textContent = "";
    try {
      const verses = await surahVerses(number);
      const parsed = QuranVerseAttrsSchema.safeParse({
        surah: number,
        ayahStart: start,
        ayahEnd: end,
        verses: verses.slice(start - 1, end),
        translation: translation.value.trim() || null,
      });
      attrs = parsed.success ? parsed.data : null;
      preview.innerHTML = attrs ? renderQuranVerse(attrs) : "";
    } catch {
      attrs = null;
      error.textContent = "The verse text could not be loaded.";
    }
  };
  surah.addEventListener("change", () => {
    from.value = "1";
    to.value = "1";
    void refresh();
  });
  from.addEventListener("input", () => {
    if (Number(to.value) < Number(from.value)) to.value = from.value;
    void refresh();
  });
  to.addEventListener("input", () => void refresh());
  translation.addEventListener("input", () => void refresh());

  const insert = textButton(
    "Insert",
    () => {
      if (!attrs) return;
      // The paragraph after the verse takes the cursor; typing over a selected verse would replace it.
      editor
        .chain()
        .focus()
        .insertContent([{ type: "quranVerse", attrs }, { type: "paragraph" }])
        .run();
      closePopover(popover, editor);
    },
    "primary",
  );
  const row = el("div", "popover-actions");
  row.append(
    textButton("Cancel", () => closePopover(popover, editor)),
    insert,
  );
  const range = el("div", "field-row");
  range.append(field("From verse", from), field("To verse", to));
  openPopover(
    popover,
    "Qur'an verse",
    field("Surah", surah),
    range,
    field("Translation (optional)", translation),
    preview,
    error,
    row,
  );
  popover.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePopover(popover, editor);
  });
  void refresh();
}
