import { resolveAnchor } from "../../lib/anchors/anchor.ts";
import {
  BaseTextResponseSchema,
  CommentariesResponseSchema,
  api,
  type CommentaryWorks,
} from "../../lib/api-client.ts";
import { HAWASHI, workById } from "../../lib/commentary/works.ts";
import { renderDoc } from "../../lib/commentary/render.ts";
import { translatorCaption } from "../../lib/hikam/caption.ts";
import { SITE } from "../../lib/site.ts";
import { arabicIndicDigits, splitAtStops } from "../../lib/text/arabic.ts";
import { clauseLines, firstClause, leadPunctuation } from "../../lib/text/clauses.ts";
import { EDITOR_HINT_KEY, readStored } from "../../lib/ui-state.ts";
import type { Anchor, Language } from "../../schema/anchor.ts";
import type { CommentarySegment, NoteSegment } from "../../schema/commentary.ts";
import { clearLayer, setLayer, type Layer } from "./highlights.ts";
import { icon, type IconName } from "./icons.ts";
import { rangeFromOffsets } from "./text-offsets.ts";

type PageData = {
  id: string;
  number: number;
  arabic: string;
  english: { text: string; translator: string; notes: string | null } | null;
};

export type NoteSpan = { anchor: Anchor; range: Range | null };

/** A note on words of the aphorism, in the margin: one of the site's ḥawāshī or of a commentary work. */
export type Note = {
  commentary: NoteSegment;
  number: number;
  kind: Language | "pair";
  spans: NoteSpan[];
};

export type BaseTexts = {
  ar: string;
  en: string | null;
  translator: string | null;
  /** The translator's note shown in the margin. */
  note: string | null;
};

const KIND_LABEL: Record<Note["kind"], string> = {
  ar: "Arabic",
  en: "English",
  pair: "both texts",
};

/**
 * The reader side of an aphorism page: base text (the newest D1 revision over
 * the repository text), commentary highlights, and the margin note. The
 * master's editing tools are loaded on top of it only for a signed-in session.
 */
export class AphorismPage {
  readonly hikmahId: string;
  readonly number: number;
  readonly folio: HTMLElement;
  readonly panel: HTMLElement;
  readonly masterTools: HTMLElement;
  texts: BaseTexts;
  notes: Note[] = [];
  /** Every commentary work's segments on this aphorism, as last loaded. */
  works: CommentaryWorks = [];
  /** The work whose notes are marked on the text and open in the margin. */
  noteWork: string = HAWASHI;
  /** Extra footer buttons for an open note; the editor adds Edit here. */
  noteActions: (note: Note) => HTMLElement[] = () => [];
  /** A click on an open note's body; the editor opens it for editing. */
  onNoteBody: ((note: Note) => void) | null = null;
  /** An open note's body, as it is shown; the commentary panel marks its search there. */
  onNoteView: (body: HTMLElement, note: Note) => void = () => {};
  /** Called after the base text or the notes are re-rendered. */
  onRender: () => void = () => {};
  /** Called after the commentary works are loaded. */
  onWorks: () => void = () => {};
  /** Re-renders the commentary panel; the panel sets it. */
  renderWorks: () => void = () => {};
  /** Buttons under a work's segments in the panel; the editor adds Add prose here. */
  workActions: (workId: string) => HTMLElement[] = () => [];
  /** Buttons on a segment in the panel; the editor adds the moves, and Edit on prose, here. */
  segmentActions: (segment: CommentarySegment) => HTMLElement[] = () => [];

  private readonly containers: Record<Language, HTMLElement>;
  private readonly index: HTMLElement;
  private readonly leader: SVGSVGElement;
  private readonly lemmaRules: HTMLElement;
  openId: string | null = null;
  private panelAnchor: Range | null = null;
  private returnFocus: HTMLElement | null = null;

  constructor(data: PageData) {
    this.hikmahId = data.id;
    this.number = data.number;
    this.texts = {
      ar: data.arabic,
      en: data.english?.text ?? null,
      translator: data.english?.translator ?? null,
      note: data.english?.notes ?? null,
    };
    this.folio = required("[data-folio]");
    this.panel = required("#hashiya");
    this.masterTools = required("[data-master-tools]");
    this.index = required("[data-note-index]");
    this.leader = required<SVGSVGElement>("[data-leader]");
    this.containers = {
      ar: required('[data-anchor-lang="ar"]'),
      en: required('[data-anchor-lang="en"]'),
    };
    this.lemmaRules = el("div", "lemma-rules");
    this.lemmaRules.setAttribute("aria-hidden", "true");
    this.containers.ar.after(this.lemmaRules);
  }

  container(lang: Language): HTMLElement {
    return this.containers[lang];
  }

  text(lang: Language): string | null {
    return lang === "ar" ? this.texts.ar : this.texts.en;
  }

  async load(): Promise<void> {
    const [texts, commentaries] = await Promise.allSettled([
      api(`/hikam/${this.hikmahId}/text`, BaseTextResponseSchema),
      api(`/hikam/${this.hikmahId}/commentaries`, CommentariesResponseSchema),
    ]);
    if (texts.status === "fulfilled") {
      const { ar, en, translatorNote } = texts.value;
      if (ar) this.texts.ar = ar.text;
      if (en) {
        this.texts = { ...this.texts, en: en.text, translator: en.translator };
      }
      if (translatorNote) this.texts.note = translatorNote.note;
    }
    this.works = commentaries.status === "fulfilled" ? commentaries.value.works : [];
    this.render(this.notesOf(this.noteWork));
    this.onWorks();
  }

  segments(workId: string): CommentarySegment[] {
    return this.works.find((w) => w.workId === workId)?.segments ?? [];
  }

  private notesOf(workId: string): NoteSegment[] {
    return this.segments(workId).filter((s) => s.kind === "note");
  }

  /** Mark a work's notes on the text in place of the ones shown. */
  showNotesOf(workId: string): void {
    if (workId === this.noteWork) return;
    if (this.openId !== null) this.closePanel();
    this.noteWork = workId;
    this.render(this.notesOf(workId));
  }

  /** The fragment that opens a note: the panel opens a work's segments, the page the ḥawāshī. */
  noteHash(id: string): string {
    return this.noteWork === HAWASHI ? `#note-${id}` : `#segment-${id}`;
  }

  /** Re-render the text and the margin notes. */
  render(commentaries: NoteSegment[]): void {
    this.renderBaseText();
    const resolved = commentaries.map((commentary) => {
      const spans = commentary.anchors.map((anchor) => ({
        anchor,
        range: this.resolve(anchor),
      }));
      const kind: Note["kind"] =
        commentary.anchors.length === 2 ? "pair" : (commentary.anchors[0]?.lang ?? "ar");
      return { commentary, kind, spans, number: 0 };
    });
    this.notes = resolved.toSorted(readingOrder);
    this.notes.forEach((note, i) => (note.number = i + 1));
    this.renderMarkers();
    this.renderHighlights();
    this.renderIndex();
    required("[data-legend]").hidden = this.notes.length === 0;
    if (this.openId !== null) {
      const open = this.notes.find((n) => n.commentary.id === this.openId);
      if (open) this.openNote(open.commentary.id, { focus: false });
      else this.closePanel();
    }
    this.position();
    this.onRender();
  }

  private renderBaseText(): void {
    this.containers.ar.replaceChildren(
      ...splitAtStops(this.texts.ar).map((piece) =>
        piece.stop ? el("span", "fasila", piece.text) : document.createTextNode(piece.text),
      ),
    );
    const english = this.containers.en.closest<HTMLElement>("[data-base]");
    const pending = document.querySelector<HTMLElement>("[data-english-pending]");
    const [head, tail] = firstClause(clauseLines(this.texts.en ?? ""));
    const [lead, rest] = leadPunctuation(head);
    const first = el("span", "first-clause", rest);
    if (lead !== "") first.prepend(el("span", "initial-lead", lead));
    this.containers.en.replaceChildren(first, el("span", "clauses", tail));
    if (english) english.hidden = this.texts.en === null;
    if (pending) pending.hidden = this.texts.en !== null;
    const caption = document.querySelector<HTMLElement>("[data-translator]");
    if (caption) {
      caption.textContent = this.texts.translator ? translatorCaption(this.texts.translator) : "";
    }
    this.renderTranslatorNote();
  }

  renderTranslatorNote(): void {
    const note = this.texts.en === null ? null : this.texts.note;
    const section = document.querySelector<HTMLElement>("[data-translator-note]");
    const text = document.querySelector<HTMLElement>("[data-translator-note-text]");
    const open = document.querySelector<HTMLElement>("[data-translator-note-open]");
    if (text) text.textContent = note ?? "";
    if (section) section.hidden = note === null;
    if (open) open.hidden = note === null;
  }

  private resolve(anchor: Anchor): Range | null {
    const text = this.text(anchor.lang);
    if (text === null) return null;
    const hit = resolveAnchor(text, anchor);
    return hit && rangeFromOffsets(this.containers[anchor.lang], hit.start, hit.end);
  }

  /** A marker after each span: the keyboard and no-highlight route to every note. */
  private renderMarkers(): void {
    const placements = this.notes.flatMap((note) =>
      note.spans.flatMap((span) => (span.range ? [{ note, span, range: span.range }] : [])),
    );
    // Insert from the end so earlier ranges are not shifted by the new nodes.
    placements.sort((a, b) => b.range.compareBoundaryPoints(Range.END_TO_END, a.range));
    for (const { note, span, range } of placements) {
      // A link, not a button: an atomic inline box would let the line break before punctuation.
      const marker = document.createElement("a");
      marker.href = this.noteHash(note.commentary.id);
      marker.className = "note-marker";
      marker.dataset["marker"] = "";
      marker.dataset["noteId"] = note.commentary.id;
      marker.textContent =
        span.anchor.lang === "ar" ? arabicIndicDigits(note.number) : String(note.number);
      marker.setAttribute("aria-label", `Note ${note.number}: ${span.anchor.quote.exact}`);
      marker.setAttribute("aria-controls", this.panel.id);
      marker.setAttribute("aria-expanded", "false");
      const end = range.cloneRange();
      end.collapse(false);
      end.insertNode(marker);
    }
    // Inserting markers moved some range ends; re-resolve against the final DOM.
    for (const note of this.notes) {
      for (const span of note.spans) span.range = this.resolve(span.anchor);
    }
  }

  private renderHighlights(): void {
    const ranges = (kind: Note["kind"]) =>
      this.notes
        .filter((n) => n.kind === kind)
        .flatMap((n) => n.spans.flatMap((s) => (s.range ? [s.range] : [])));
    setLayer("note-en", ranges("en"));
    setLayer("note-pair", ranges("pair"));
    this.drawLemmaRules();
  }

  /**
   * An Arabic lemma is ruled above, as in a manuscript. A text decoration
   * cannot do it: an overline sits at the font's ascent, through stacked
   * harakat, and Chromium breaks a highlight's decoration around every glyph.
   */
  private drawLemmaRules(): void {
    const origin = this.lemmaRules.getBoundingClientRect();
    this.lemmaRules.style.fontSize = getComputedStyle(this.containers.ar).fontSize;
    const lines = this.notes
      .filter((n) => n.kind === "ar")
      .flatMap((n) => n.spans.flatMap((s) => (s.range ? lineRects(s.range) : [])));
    this.lemmaRules.replaceChildren(
      ...lines.map((line) => {
        const rule = el("span", "lemma-rule");
        rule.style.left = `${line.left - origin.left}px`;
        rule.style.top = `${line.top - origin.top}px`;
        rule.style.width = `${line.width}px`;
        return rule;
      }),
    );
  }

  private renderIndex(): void {
    const heading = this.index.querySelector("h2");
    const work = workById(this.noteWork);
    heading?.replaceChildren(work?.commentator.shortName ?? "Ḥawāshī");
    if (work) heading?.append(el("span", "print-title", `, ${work.title}`));
    this.index.querySelector("ol")?.replaceChildren(...this.notes.map((n) => indexItem(n)));
    this.index.hidden = this.notes.length === 0;
  }

  /** Clear the margin and position it beside `near`; the caller fills the returned panel. */
  showPanel(near: Range | null, label: string): HTMLElement {
    this.panel.replaceChildren();
    this.panel.setAttribute("aria-label", label);
    this.panel.hidden = false;
    this.panelAnchor = near;
    requestAnimationFrame(() => this.position());
    return this.panel;
  }

  openNote(id: string, options: { focus?: boolean; trigger?: HTMLElement | null } = {}): void {
    const note = this.notes.find((n) => n.commentary.id === id);
    if (!note) return;
    this.openId = id;
    if (options.trigger) this.returnFocus = options.trigger;
    const firstRange = note.spans.find((s) => s.range)?.range ?? null;
    const panel = this.showPanel(firstRange, `Note ${note.number}`);
    panel.append(this.noteView(note));
    setLayer(
      "note-active",
      note.spans.flatMap((s) => (s.range ? [s.range] : [])),
    );
    for (const node of document.querySelectorAll<HTMLElement>("[data-note-id]")) {
      const current = node.dataset["noteId"] === id;
      if (node.classList.contains("note-marker")) {
        node.setAttribute("aria-expanded", String(current));
      } else node.setAttribute("aria-current", String(current));
    }
    const hash = this.noteHash(id);
    if (location.hash !== hash) history.replaceState(null, "", hash);
    const sheet = this.isSheet();
    if (sheet && firstRange) scrollAboveSheet(firstRange);
    if (options.focus !== false) panel.focus({ preventScroll: !sheet });
  }

  closePanel(): void {
    this.panel.hidden = true;
    this.panel.replaceChildren();
    this.openId = null;
    this.panelAnchor = null;
    clearLayer("note-active");
    this.leader.replaceChildren();
    for (const node of document.querySelectorAll<HTMLElement>("[data-note-id]")) {
      if (node.classList.contains("note-marker")) node.setAttribute("aria-expanded", "false");
      else node.removeAttribute("aria-current");
    }
    document.querySelector("[data-translator-note-open]")?.setAttribute("aria-expanded", "false");
    if (/^#(note|segment)-/.test(location.hash)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    this.returnFocus?.focus();
    this.returnFocus = null;
  }

  /** The translator's note in the bottom sheet, where the margin does not fit beside the text. */
  openTranslatorNote(trigger: HTMLElement): void {
    const text = document.querySelector("[data-translator-note-text]")?.textContent;
    if (!text) return;
    this.closePanel();
    this.returnFocus = trigger;
    const panel = this.showPanel(null, "Translator's note");
    const kind = el("div", "h-kind");
    const tag = el("h2", "tag", "Translator's note");
    tag.id = "translator-note-sheet-title";
    kind.append(
      tag,
      closeButton(() => this.closePanel()),
    );
    panel.append(kind, el("p", "translator-note-body", text));
    panel.setAttribute("aria-labelledby", tag.id);
    trigger.setAttribute("aria-expanded", "true");
    panel.focus();
  }

  private noteView(note: Note): DocumentFragment {
    const fragment = document.createDocumentFragment();
    const id = `note-${note.commentary.id}`;
    const work = workById(this.noteWork);

    const kind = el("div", "h-kind");
    // The kind is spoken but not shown: the legend's swatch carries it, and the
    // label must fit on one line beside the close button.
    const tag = el("span", "tag", `${work?.commentator.shortName ?? "Ḥāshiya"} ${note.number}`);
    tag.append(el("span", "visually-hidden", ` · ${KIND_LABEL[note.kind]}`));
    tag.id = `${id}-title`;
    const arTag = el("span", "ar-tag", work ? "شرح" : "حاشية");
    arTag.lang = "ar";
    arTag.dir = "rtl";
    const close = closeButton(() => this.closePanel());
    kind.append(tag, arTag, close);

    const lemma = el("div", "h-lemma");
    for (const span of note.spans) {
      const quote = el("span", span.anchor.lang === "ar" ? "" : "en", span.anchor.quote.exact);
      if (span.anchor.lang === "ar") {
        quote.lang = "ar";
        quote.dir = "rtl";
      }
      lemma.append(quote);
    }
    if (note.spans.some((s) => s.range === null)) {
      lemma.append(el("p", "h-orphan", "The base text has changed and this span was not found."));
    }

    const body = el("div", "h-body commentary");
    if (work?.language === "ar") {
      body.lang = "ar";
      body.dir = "rtl";
    }
    body.innerHTML = renderDoc(note.commentary.body, work?.language ?? "en");
    this.onNoteView(body, note);
    body.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("a") || !document.getSelection()?.isCollapsed) return;
      this.onNoteBody?.(note);
    });

    const foot = el("div", "h-foot");
    const status = el("span", "h-status");
    status.setAttribute("role", "status");
    const url = `${location.origin}/hikam/${this.number}${this.noteHash(note.commentary.id)}`;
    const share = tipButton("share", "Share a link to this note", async () => {
      if (typeof navigator.share === "function") {
        await navigator
          .share({ title: `${SITE.title} ${this.number}, note ${note.number}`, url })
          .catch(() => {});
      } else {
        status.textContent = (await copy(url)) ? "Link copied" : url;
      }
    });
    const cite = tipButton("cite", "Copy a citation", async () => {
      const citation = work
        ? `${work.commentator.name}, ${work.title}, on aphorism ${this.number} of ${SITE.title}. ${url}`
        : `${SITE.author}, ${SITE.title}, aphorism ${this.number}, ḥāshiya ${note.number}. ${url}`;
      status.textContent = (await copy(citation)) ? "Citation copied" : citation;
    });
    foot.append(status, share, cite, ...this.noteActions(note));

    fragment.append(kind, lemma, body, foot);
    const others = this.notes.filter((n) => n !== note);
    if (others.length > 0) {
      const list = el("ol", "other-notes");
      list.setAttribute("aria-label", "Other notes on this aphorism");
      list.append(...others.map((n) => indexItem(n)));
      fragment.append(list);
    }
    this.panel.setAttribute("aria-labelledby", tag.id);
    return fragment;
  }

  /**
   * Whether the margin has collapsed under the text, with notes in a bottom
   * sheet. The folio's container query decides, and flags it with --margin-sheet.
   */
  private isSheet(): boolean {
    return getComputedStyle(this.folio).getPropertyValue("--margin-sheet").trim() === "1";
  }

  /** Place the margin note beside its span and draw the leader line to it. */
  position(): void {
    this.leader.replaceChildren();
    const margin = this.panel.parentElement;
    if (!margin) return;
    margin.style.removeProperty("min-height");
    if (this.panel.hidden || this.isSheet()) {
      this.panel.style.removeProperty("--note-top");
      coverHungNote(margin);
      return;
    }
    const marginBox = margin.getBoundingClientRect();
    const first = this.panelAnchor ? (lineRects(this.panelAnchor)[0] ?? null) : null;
    const minTop = 32;
    const maxTop = Math.max(minTop, marginBox.height - this.panel.offsetHeight - 16);
    const wanted = first ? first.top - marginBox.top - 20 : minTop;
    const top = Math.min(Math.max(wanted, minTop), maxTop);
    this.panel.style.setProperty("--note-top", `${top}px`);
    // The note is out of flow; grow the folio when it is taller than the text.
    margin.style.minHeight = `${top + this.panel.offsetHeight + 32}px`;
    if (!first) return;

    const folio = this.folio.getBoundingClientRect();
    const textBlock = this.folio.querySelector(".text-block")?.getBoundingClientRect();
    const panelBox = this.panel.getBoundingClientRect();
    const sx = first.right - folio.left + 2;
    const sy = first.bottom - folio.top;
    const gutter = (textBlock ? textBlock.right : first.right) - folio.left + 14;
    const hx = panelBox.left - folio.left;
    const hy = panelBox.top - folio.top + 18;
    const ns = "http://www.w3.org/2000/svg";
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", `M ${sx} ${sy} H ${gutter} L ${hx} ${hy}`);
    const diamond = document.createElementNS(ns, "rect");
    diamond.setAttribute("width", "6");
    diamond.setAttribute("height", "6");
    diamond.setAttribute("x", String(sx - 3));
    diamond.setAttribute("y", String(sy - 3));
    diamond.setAttribute("transform", `rotate(45 ${sx} ${sy})`);
    this.leader.append(path, diamond);
  }

  /** Notes whose span is under the point, shortest first. */
  notesAt(x: number, y: number): Note[] {
    const hits: Array<{ note: Note; length: number }> = [];
    for (const note of this.notes) {
      for (const span of note.spans) {
        if (!span.range) continue;
        const inside = [...span.range.getClientRects()].some(
          (r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom,
        );
        if (inside) hits.push({ note, length: span.range.toString().length });
      }
    }
    return hits.toSorted((a, b) => a.length - b.length).map((h) => h.note);
  }

  hoverNote(note: Note | null): void {
    if (note === null) clearLayer("note-hover");
    else
      setLayer(
        "note-hover",
        note.spans.flatMap((s) => (s.range ? [s.range] : [])),
      );
  }

  setDraft(ranges: Range[]): void {
    if (ranges.length === 0) clearLayer("note-draft");
    else setLayer("note-draft" satisfies Layer, ranges);
  }

  bindEvents(): void {
    const resized = new ResizeObserver(() => this.position());
    resized.observe(this.panel);
    const translatorNote = document.querySelector("[data-translator-note]");
    if (translatorNote) resized.observe(translatorNote);
    for (const container of Object.values(this.containers)) {
      container.addEventListener("click", (event) => {
        if (!(event instanceof MouseEvent)) return;
        const selection = document.getSelection();
        if (selection && !selection.isCollapsed) return;
        const [hit] = this.notesAt(event.clientX, event.clientY);
        if (hit) this.openNote(hit.commentary.id, { trigger: null });
      });
      // A finger has no hover; its tap opens the note instead.
      container.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const [hit] = this.notesAt(event.clientX, event.clientY);
        container.classList.toggle("has-hit", hit !== undefined);
        this.hoverNote(hit ?? null);
      });
      container.addEventListener("pointerleave", () => {
        container.classList.remove("has-hit");
        this.hoverNote(null);
      });
    }
    const translatorNoteOpen = document.querySelector<HTMLElement>("[data-translator-note-open]");
    translatorNoteOpen?.addEventListener("click", () =>
      this.openTranslatorNote(translatorNoteOpen),
    );
    this.folio.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const trigger = target?.closest<HTMLElement>("a.note-marker, button[data-note-id]");
      const id = trigger?.dataset["noteId"];
      if (trigger && id) {
        event.preventDefault();
        event.stopPropagation();
        this.openNote(id, { trigger });
      }
    });
    this.folio.addEventListener("pointerover", (event) => {
      if (event.pointerType === "touch") return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("[data-anchor-lang]") && !target.closest(".note-marker")) return;
      const id = target?.closest<HTMLElement>("a.note-marker, button[data-note-id]")?.dataset[
        "noteId"
      ];
      this.hoverNote(this.notes.find((n) => n.commentary.id === id) ?? null);
    });
    document.addEventListener("keydown", (event) => {
      // The composer handles its own Escape so a draft is never dropped by accident.
      const composing = this.panel.querySelector(".composer-editor") !== null;
      if (event.key === "Escape" && !this.panel.hidden && !composing) this.closePanel();
    });
    window.addEventListener("hashchange", () => this.openFromHash());
    // Text reflows, and the margin may collapse, whenever the folio's width changes.
    let width = 0;
    new ResizeObserver(([entry]) => {
      const next = entry?.contentRect.width ?? 0;
      if (next === width) return;
      width = next;
      this.position();
    }).observe(this.folio);
    new ResizeObserver(() => this.drawLemmaRules()).observe(this.containers.ar);
    void document.fonts.ready.then(() => this.position());
    void document.fonts.ready.then(() => this.drawLemmaRules());
  }

  openFromHash(): void {
    const id = /^#note-([a-z0-9-]+)$/.exec(location.hash)?.[1];
    if (id && id !== this.openId) this.openNote(id, { focus: false });
  }
}

/** A note's number and opening words, as a button that opens it. */
function indexItem(note: Note): HTMLLIElement {
  const item = el("li");
  const button = el("button");
  button.type = "button";
  button.dataset["noteId"] = note.commentary.id;
  const quote = el("span", "quote");
  const first = note.spans[0]?.anchor;
  if (first) {
    quote.textContent = first.quote.exact;
    if (first.lang === "ar") {
      quote.lang = "ar";
      quote.dir = "rtl";
    }
  }
  button.append(el("b", "", String(note.number)), quote);
  if (note.spans.some((s) => s.range === null)) button.append(el("em", "", " (text changed)"));
  item.append(button);
  return item;
}

function readingOrder(a: Omit<Note, "number">, b: Omit<Note, "number">): number {
  const key = (n: Omit<Note, "number">) => {
    const ar = n.spans.find((s) => s.anchor.lang === "ar")?.anchor.position.start;
    const en = n.spans.find((s) => s.anchor.lang === "en")?.anchor.position.start;
    return ar === undefined ? [1, en ?? 0] : [0, ar];
  };
  const [ka, kb] = [key(a), key(b)];
  return (ka[0] ?? 0) - (kb[0] ?? 0) || (ka[1] ?? 0) - (kb[1] ?? 0);
}

/** A translator's note hung beside the English is out of flow; keep the margin tall enough for it. */
function coverHungNote(margin: HTMLElement): void {
  const note = margin.querySelector<HTMLElement>(":scope > [data-translator-note]");
  if (!note || note.hidden || getComputedStyle(note).position !== "absolute") return;
  const bottom = note.getBoundingClientRect().bottom - margin.getBoundingClientRect().top;
  margin.style.minHeight = `${bottom + 32}px`;
}

/** The span's box on each line it covers, merged across bidi runs and inline elements. */
function lineRects(range: Range): DOMRect[] {
  const lines: DOMRect[] = [];
  for (const rect of range.getClientRects()) {
    if (rect.width === 0) continue;
    const i = lines.findIndex((l) => Math.abs(rect.top - l.top) < l.height / 2);
    const line = lines[i];
    if (!line) {
      lines.push(DOMRect.fromRect(rect));
      continue;
    }
    const left = Math.min(line.left, rect.left);
    const right = Math.max(line.right, rect.right);
    lines[i] = new DOMRect(left, line.top, right - left, line.height);
  }
  return lines;
}

/** The sheet covers the lower half of the viewport; keep the span in the upper part. */
function scrollAboveSheet(range: Range): void {
  const rect = range.getBoundingClientRect();
  const target = window.innerHeight * 0.2;
  if (rect.top < 64 || rect.bottom > window.innerHeight * 0.42) {
    window.scrollBy({ top: rect.top - target, behavior: "smooth" });
  }
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function required<T extends Element = HTMLElement>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function textButton(
  label: string,
  onClick: () => void | Promise<void>,
  className = "",
): HTMLButtonElement {
  const button = el("button", `text-button ${className}`.trim(), label);
  button.type = "button";
  button.addEventListener("click", () => void onClick());
  return button;
}

/** An icon button named and tipped like the top bar's. */
function tipButton(
  name: IconName,
  label: string,
  onClick: () => void | Promise<void>,
): HTMLButtonElement {
  const button = el("button", "icon-button quiet");
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.dataset["tip"] = label;
  button.dataset["tipAlign"] = "end";
  button.innerHTML = icon(name);
  button.addEventListener("click", () => void onClick());
  return button;
}

export function closeButton(onClick: () => void): HTMLButtonElement {
  const button = el("button", "icon-button h-close");
  button.type = "button";
  button.setAttribute("aria-label", "Close");
  button.innerHTML =
    '<svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" stroke-width="1.6"/></svg>';
  button.addEventListener("click", onClick);
  return button;
}

/** `extend` runs before the first load, so it sees every render and load. */
export async function initAphorismPage(extend?: (page: AphorismPage) => void): Promise<void> {
  const dataElement = document.getElementById("hikmah-data");
  if (!dataElement?.textContent) return;
  const page = new AphorismPage(JSON.parse(dataElement.textContent) as PageData);
  extend?.(page);
  page.bindEvents();
  await page.load();
  page.openFromHash();
  if (readStored(EDITOR_HINT_KEY) !== null) {
    const { initMaster } = await import("./master.ts");
    await initMaster(page);
  }
}
