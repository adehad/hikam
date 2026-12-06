import { resolveAnchor } from "../anchors/anchor.ts";
import type { Anchor, Language } from "../../schema/anchor.ts";

export type NoteKind = Language | "pair";

/** A commentary placed on the base texts, numbered in reading order. */
export type PlacedNote<T> = {
  number: number;
  kind: NoteKind;
  item: T;
  spans: Partial<Record<Language, { start: number; end: number }>>;
};

/** A run of base text with the notes that cover it, and the notes whose marker follows it. */
export type Segment = {
  text: string;
  kinds: NoteKind[];
  markers: number[];
};

/**
 * Resolve each item's anchors against the current texts and number the notes
 * in reading order: Arabic anchors first by position, then English-only ones.
 * Notes none of whose anchors resolve are left out.
 */
export function placeNotes<T>(
  items: readonly T[],
  anchorsOf: (item: T) => readonly Anchor[],
  texts: Record<Language, string | null>,
): PlacedNote<T>[] {
  const placed = items.flatMap((item) => {
    const anchors = anchorsOf(item);
    const spans: PlacedNote<T>["spans"] = {};
    for (const anchor of anchors) {
      const text = texts[anchor.lang];
      const hit = text === null ? null : resolveAnchor(text, anchor);
      if (hit) spans[anchor.lang] = { start: hit.start, end: hit.end };
    }
    if (!spans.ar && !spans.en) return [];
    const kind: NoteKind = anchors.length === 2 ? "pair" : (anchors[0]?.lang ?? "ar");
    return [{ number: 0, kind, item, spans }];
  });
  const key = (n: PlacedNote<T>) =>
    n.spans.ar ? [0, n.spans.ar.start] : [1, n.spans.en?.start ?? 0];
  const ordered = placed.toSorted((a, b) => {
    const [ka, kb] = [key(a), key(b)];
    return (ka[0] ?? 0) - (kb[0] ?? 0) || (ka[1] ?? 0) - (kb[1] ?? 0);
  });
  ordered.forEach((note, i) => (note.number = i + 1));
  return ordered;
}

/**
 * Cut a base text into runs at every span boundary. Each note's marker goes at
 * the end of the word its span ends in, so a marker never splits a word and
 * breaks the joining of Arabic letters.
 */
export function segmentText<T>(
  text: string,
  lang: Language,
  notes: readonly PlacedNote<T>[],
): Segment[] {
  const spans = notes.flatMap((note) => {
    const span = note.spans[lang];
    return span ? [{ ...span, note }] : [];
  });
  const markerAt = new Map<number, number[]>();
  for (const { end, note } of spans) {
    const at = wordEnd(text, end);
    markerAt.set(at, [...(markerAt.get(at) ?? []), note.number]);
  }
  const cuts = new Set([0, text.length, ...markerAt.keys()]);
  for (const { start, end } of spans) cuts.add(start).add(end);
  const points = [...cuts].toSorted((a, b) => a - b);

  const segments: Segment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i] ?? 0;
    const to = points[i + 1] ?? 0;
    const kinds = [
      ...new Set(spans.filter((s) => s.start <= from && s.end >= to).map((s) => s.note.kind)),
    ];
    segments.push({ text: text.slice(from, to), kinds, markers: markerAt.get(to) ?? [] });
  }
  return segments.filter((s) => s.text.length > 0 || s.markers.length > 0);
}

/** First offset at or after `at` that is not inside a word; punctuation stays with its word. */
function wordEnd(text: string, at: number): number {
  let i = at;
  while (i < text.length && !/\s/.test(text[i] ?? "")) i++;
  return i;
}
