import type { NoteSegment } from "../../schema/commentary.ts";
import { renderDoc } from "../../lib/commentary/render.ts";
import { SHEET_SIZES, type PrintOptions } from "../../lib/print/options.ts";
import {
  placeNotes,
  segmentText,
  type NoteKind,
  type PlacedNote,
  type Segment,
} from "../../lib/print/segments.ts";
import { toranjSvg } from "../../lib/hikam/toranj.ts";
import { SITE } from "../../lib/site.ts";
import { arabicIndicDigits, splitAtStops } from "../../lib/text/arabic.ts";
import { clauseLines, leadPunctuation } from "../../lib/text/clauses.ts";

export type PrintItem = {
  number: number;
  arabic: string;
  english: { text: string; translator: string; notes: string | null } | null;
  /** The notes of the site's ḥawāshī. */
  commentaries: NoteSegment[];
};

export type SheetDeps = {
  /** The illuminated headpiece for an aphorism, drawn above its text. */
  headpiece: (number: number) => Node;
};

/** Font scale tried first when an aphorism shares its sheet with notes. */
const WITH_NOTES_FIT = 0.8;
/** Notes on a continuation sheet are packed at this scale, then grown to fill. */
const NOTES_FIT = 0.85;
/** Smallest scale for notes before a long one is split across sheets. */
const NOTES_MIN_FIT = 0.7;
/** Smallest scale for the aphorism itself, and for a paragraph too long to split. */
const MIN_FIT = 0.45;
/** Measured overflow below this many pixels is rounding, not clipping. */
const SLACK = 1;

const KIND_LABEL: Record<NoteKind, string> = {
  ar: "On the Arabic",
  en: "On the English",
  pair: "On both texts",
};

const SOURCE_LINE = `${SITE.author}, ${SITE.title}`;

/** Highlight runs of each Arabic paragraph, drawn with its fāṣilas once the layout is final. */
const arabicMarks = new WeakMap<HTMLElement, Segment[]>();

/**
 * Lay out one sheet per aphorism into `root`, scaling the type down to fit and
 * flowing notes that do not fit onto continuation sheets. The root must be in
 * the document with its fonts loaded, because fitting measures the layout.
 */
export function buildSheets(
  root: HTMLElement,
  items: readonly PrintItem[],
  options: PrintOptions,
  deps: SheetDeps,
): number {
  root.replaceChildren();
  for (const item of items) layoutItem(root, item, options, deps);
  const stops: Range[] = [];
  for (const paragraph of root.querySelectorAll<HTMLElement>(".b-arabic")) {
    const segments = arabicMarks.get(paragraph);
    if (segments) stops.push(...drawArabicMarks(paragraph, segments));
  }
  if ("highlights" in CSS) CSS.highlights.set("fasila-stop", new Highlight(...stops));
  return root.childElementCount;
}

function layoutItem(
  root: HTMLElement,
  item: PrintItem,
  options: PrintOptions,
  deps: SheetDeps,
): void {
  const wide = options.size === "16:9";
  const placed = options.annotations
    ? placeNotes(item.commentaries, (c) => c.anchors, {
        ar: item.arabic,
        en: item.english?.text ?? null,
      })
    : [];
  const texts = textBlocks(item, placed);
  const notes: HTMLElement[] = [
    ...(options.notes && item.english?.notes ? [translatorNote(item.english.notes)] : []),
    ...placed.map((note) => noteBlock(note, item)),
  ];
  const caption = item.english ? `Translated by ${item.english.translator}` : "";

  // Main sheet: the aphorism with as many notes as fit at a comfortable size.
  let main = newSheet(item.number, caption, options, deps, "main");
  root.append(main.sheet);
  let taken = notes.length;
  for (; taken >= 0; taken--) {
    fill(main, texts, notes.slice(0, taken), wide);
    if (fitsAt(main.sheet, WITH_NOTES_FIT)) break;
  }
  if (taken < 0) {
    taken = 0;
    fill(main, texts, [], wide);
  }
  if (!grow(main.sheet, MIN_FIT)) {
    // The text alone overflows at the smallest size: the English moves on.
    const [arabic, ...rest] = texts;
    main.sheet.remove();
    main = newSheet(item.number, caption, options, deps, "main");
    root.append(main.sheet);
    fill(main, arabic ? [arabic] : [], [], false);
    grow(main.sheet, MIN_FIT);
    const english = newSheet(item.number, caption, options, deps, "continued");
    root.append(english.sheet);
    fill(english, rest, [], false);
    grow(english.sheet, MIN_FIT);
  }

  // Continuation sheets: the remaining notes, one or two columns at a time.
  const queue = notes.slice(taken);
  while (queue.length > 0) {
    const page = newSheet(item.number, caption, options, deps, "continued");
    root.append(page.sheet);
    packNotes(page, queue, wide ? 2 : 1);
    grow(page.sheet, MIN_FIT);
  }
}

type Sheet = { sheet: HTMLElement; flow: HTMLElement };

function newSheet(
  number: number,
  caption: string,
  options: PrintOptions,
  deps: SheetDeps,
  kind: "main" | "continued",
): Sheet {
  const sheet = el("section", "sheet");
  sheet.dataset.kind = kind;
  sheet.dataset.size = options.size;
  sheet.setAttribute(
    "aria-label",
    `Aphorism ${number}${kind === "continued" ? ", continued" : ""}`,
  );
  const frame = el("div", "sheet-frame");
  const head = el("header", "sheet-head");
  if (kind === "main") head.append(deps.headpiece(number));
  else head.append(el("p", "sheet-continued", `Aphorism ${number}, continued`));
  const body = el("div", "sheet-body");
  const flow = el("div", "sheet-flow");
  body.append(flow);
  const foot = el("footer", "sheet-foot");
  foot.append(
    el("span", "foot-source", SOURCE_LINE),
    el("span", "foot-translator", caption),
    el("span", "foot-number", String(number)),
  );
  frame.append(head, body, foot);
  sheet.append(frame);
  return { sheet, flow };
}

/** Text in the first column; notes after it, or beside it on a wide slide. */
function fill(target: Sheet, texts: HTMLElement[], notes: HTMLElement[], wide: boolean): void {
  const text = el("div", "col col-text");
  text.append(...texts);
  if (notes.length === 0) {
    target.flow.replaceChildren(text);
  } else if (wide) {
    const side = el("div", "col col-notes");
    side.append(...notes);
    target.flow.replaceChildren(text, side);
  } else {
    text.append(...notes);
    target.flow.replaceChildren(text);
  }
  target.flow.dataset.cols = String(target.flow.childElementCount);
}

/** Move notes from the front of the queue into columns until the next one would overflow. */
function packNotes(target: Sheet, queue: HTMLElement[], columns: number): void {
  const cols = Array.from({ length: columns }, () => el("div", "col col-notes"));
  target.flow.replaceChildren(...cols);
  target.flow.dataset.cols = String(columns);
  setFit(target.sheet, NOTES_FIT);
  for (const col of cols) {
    while (queue.length > 0) {
      const next = queue[0];
      if (next === undefined) break;
      col.append(next);
      if (overflows(target.sheet)) {
        next.remove();
        break;
      }
      queue.shift();
    }
  }
  if (cols[0]?.childElementCount !== 0) return;

  // Not even one note fits at the packing size: shrink it a little, or split it.
  const first = queue.shift();
  const col = cols[0];
  if (first === undefined || col === undefined) return;
  col.append(first);
  if (fitsAt(target.sheet, NOTES_MIN_FIT)) return;
  setFit(target.sheet, NOTES_MIN_FIT);
  const rest = splitNote(first, () => overflows(target.sheet));
  if (rest) queue.unshift(rest);
}

/**
 * Move a note's trailing paragraphs into a "continued" copy until the note
 * fits. Returns the copy, or null when nothing could move.
 */
function splitNote(note: HTMLElement, overflowing: () => boolean): HTMLElement | null {
  const body = note.querySelector(".note-body");
  if (!body) return null;
  const moved: Element[] = [];
  while (overflowing() && body.childElementCount > 1 && body.lastElementChild) {
    moved.unshift(body.lastElementChild);
    body.lastElementChild.remove();
  }
  if (moved.length === 0) return null;
  const rest = note.cloneNode(false) as HTMLElement;
  const head = note.querySelector(".note-head")?.cloneNode(true) as HTMLElement | undefined;
  if (head) {
    head.append(" (continued)");
    rest.append(head);
  }
  const restBody = el("div", "note-body");
  restBody.append(...moved);
  rest.append(restBody);
  return rest;
}

/** Sheets whose text is still clipped after layout. */
export function clippedSheets(root: HTMLElement): number[] {
  return [...root.querySelectorAll<HTMLElement>(".sheet")].flatMap((sheet, i) =>
    overflows(sheet) ? [i + 1] : [],
  );
}

function setFit(sheet: HTMLElement, fit: number): void {
  sheet.style.setProperty("--fit", fit.toFixed(3));
}

function overflows(sheet: HTMLElement): boolean {
  return [...sheet.querySelectorAll<HTMLElement>(".col")].some(
    (col) => col.scrollHeight > col.clientHeight + SLACK,
  );
}

function fitsAt(sheet: HTMLElement, fit: number): boolean {
  setFit(sheet, fit);
  return !overflows(sheet);
}

/** Largest scale between `min` and 1 at which the sheet does not overflow; false if none. */
function grow(sheet: HTMLElement, min: number): boolean {
  if (fitsAt(sheet, 1)) return true;
  if (!fitsAt(sheet, min)) return false;
  let low = min;
  let high = 1;
  while (high - low > 0.01) {
    const mid = (low + high) / 2;
    if (fitsAt(sheet, mid)) low = mid;
    else high = mid;
  }
  setFit(sheet, low);
  return true;
}

function textBlocks(item: PrintItem, placed: PlacedNote<NoteSegment>[]): HTMLElement[] {
  const arabic = el("p", "b-arabic");
  arabic.lang = "ar";
  arabic.dir = "rtl";
  arabic.textContent = item.arabic;
  arabicMarks.set(
    arabic,
    placed.some((note) => note.spans.ar) ? segmentText(item.arabic, "ar", placed) : [],
  );
  if (!item.english) return [arabic];

  const english = el("div", "b-english");
  const divider = el("div", "b-divider");
  divider.append(toranjSvg());
  english.append(divider);
  const text = el("p", "b-english-text");
  text.lang = "en";
  const [lead] = leadPunctuation(item.english.text);
  text.dataset["initial"] = item.english.text.charAt(lead.length);
  text.append(...markedEnglish(clauseLines(item.english.text), placed));
  markInitial(text, lead.length);
  english.append(text);
  return [arabic, english];
}

/**
 * Wraps the raised initial, the letter at `at` past any opening punctuation,
 * in a span: ::first-letter would take that punctuation into the initial.
 */
function markInitial(paragraph: HTMLElement, at: number): void {
  const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
  let offset = at;
  for (let node = walker.nextNode(); node instanceof Text; node = walker.nextNode()) {
    if (offset < node.length) {
      const letter = node.splitText(offset);
      letter.splitText(1);
      const span = el("span", "b-initial");
      letter.before(span);
      span.append(letter);
      return;
    }
    offset -= node.length;
  }
}

/** English highlights are inline spans: left-to-right runs keep their order in the PDF. */
function markedEnglish(text: string, placed: PlacedNote<NoteSegment>[]): Node[] {
  return segmentText(text, "en", placed).flatMap((segment) => {
    const nodes: Node[] = [];
    if (segment.kinds.length === 0) {
      nodes.push(document.createTextNode(segment.text));
    } else {
      const span = el("span", ["hl", ...segment.kinds.map((k) => `hl-${k}`)].join(" "));
      span.textContent = segment.text;
      nodes.push(span);
    }
    if (segment.markers.length > 0) nodes.push(el("sup", "mk", segment.markers.join(",")));
    return nodes;
  });
}

/**
 * Arabic highlights and markers are boxes laid over the paragraph rather than
 * elements around the text. Chromium writes each differently styled run of a
 * right-to-left line to the PDF separately and in visual order, so wrapping
 * words in spans would scramble the order of the text layer; one text node
 * keeps each line a single, correctly ordered run. For the same reason each
 * sentence stop gets a fāṣila drawn over it, and its glyph is hidden by a
 * highlight rather than a span. Returns the ranges of the stops.
 */
function drawArabicMarks(paragraph: HTMLElement, segments: Segment[]): Range[] {
  const text = paragraph.firstChild;
  if (!(text instanceof Text)) return [];
  const origin = paragraph.getBoundingClientRect();
  const layer = el("span", "hl-layer");
  layer.setAttribute("aria-hidden", "true");
  const range = document.createRange();
  const place = (node: HTMLElement, rect: DOMRect, size = true) => {
    node.style.left = `${rect.left - origin.left}px`;
    node.style.top = `${rect.top - origin.top}px`;
    if (size) {
      node.style.width = `${rect.width}px`;
      node.style.height = `${rect.height}px`;
    }
    layer.append(node);
  };
  let offset = 0;
  for (const segment of segments) {
    const start = offset;
    offset += segment.text.length;
    if (segment.kinds.length > 0) {
      range.setStart(text, start);
      range.setEnd(text, offset);
      for (const rect of range.getClientRects()) {
        if (rect.width === 0) continue;
        for (const kind of segment.kinds) place(el("span", `hl-box hl-box-${kind}`), rect);
      }
    }
    if (segment.markers.length > 0 && offset > 0) {
      range.setStart(text, offset - 1);
      range.setEnd(text, offset);
      const rect = [...range.getClientRects()].at(-1);
      const digits = segment.markers.map(arabicIndicDigits).join("،");
      if (rect) place(el("span", "mk mk-ar", digits), rect, false);
    }
  }
  const stops: Range[] = [];
  let at = 0;
  for (const piece of splitAtStops(text.data)) {
    if (piece.stop) {
      const stop = document.createRange();
      stop.setStart(text, at);
      stop.setEnd(text, at + piece.text.length);
      const rect = [...stop.getClientRects()].at(-1);
      if (rect) {
        const centre = new DOMRect(rect.left + rect.width / 2, rect.top + rect.height / 2);
        place(el("span", "fasila-disc"), centre, false);
      }
      stops.push(stop);
    }
    at += piece.text.length;
  }
  paragraph.append(layer);
  return stops;
}

function translatorNote(text: string): HTMLElement {
  const note = el("aside", "b-note b-tnote");
  note.append(el("p", "note-head", "Translator's note"));
  const body = el("div", "note-body");
  body.append(el("p", "", text));
  note.append(body);
  return note;
}

function noteBlock(note: PlacedNote<NoteSegment>, item: PrintItem): HTMLElement {
  const block = el("aside", `b-note b-note-${note.kind}`);
  const head = el("p", "note-head");
  head.append(el("span", "note-number", String(note.number)), ` ${KIND_LABEL[note.kind]}`);
  const quotes = (["ar", "en"] as const).flatMap((lang) => {
    const span = note.spans[lang];
    const text = lang === "ar" ? item.arabic : item.english?.text;
    if (!span || text === undefined) return [];
    const quote = el("span", "note-quote", text.slice(span.start, span.end));
    if (lang === "ar") {
      quote.lang = "ar";
      quote.dir = "rtl";
    }
    return [quote];
  });
  if (quotes.length > 0) head.append(": ", ...interleave(quotes, " · "));
  const body = el("div", "note-body");
  // renderDoc escapes every text and attribute and emits only whitelisted markup.
  body.innerHTML = renderDoc(note.item.body);
  for (const verse of body.querySelectorAll<HTMLElement>(".ayah-text")) flattenVerse(verse);
  block.append(head, body);
  return block;
}

/**
 * Make a Qur'an verse one text node, for the reason given at drawArabicMarks.
 * The renderer's no-wrap span around the last word and the verse number
 * becomes a no-break space, and the number takes the text colour.
 */
function flattenVerse(verse: HTMLElement): void {
  for (const span of verse.querySelectorAll(".nw")) {
    span.replaceWith((span.textContent ?? "").replace(/ /g, " "));
  }
  verse.normalize();
}

function interleave(nodes: Node[], separator: string): (Node | string)[] {
  return nodes.flatMap((node, i) => (i === 0 ? [node] : [separator, node]));
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Page and sheet size for the chosen format, as CSS. */
export function pageCss(options: PrintOptions): string {
  const { width, height } = SHEET_SIZES[options.size];
  return `@page { size: ${width}in ${height}in; margin: 0; }
:root { --sheet-w: ${width}in; --sheet-h: ${height}in; }`;
}
