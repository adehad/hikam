import { Document, Encoder } from "flexsearch";
import { foldForSearch } from "./fold.ts";

export type SearchDoc = {
  id: number;
  arabic: string;
  english: string;
};

/** Serialised index as written by `exportSearchIndex`, keyed by FlexSearch export key. */
export type SerialisedIndex = Record<string, string>;

/**
 * Index and query share this configuration; an exported index only imports
 * into an index built with identical options.
 */
export function createSearchIndex(): Document<SearchDoc> {
  const encoder = new Encoder({ normalize: foldForSearch, dedupe: false });
  return new Document<SearchDoc>({
    document: {
      id: "id",
      index: [
        { field: "arabic", tokenize: "forward", encoder },
        { field: "english", tokenize: "forward", encoder },
      ],
    },
  });
}

export function exportSearchIndex(index: Document<SearchDoc>): SerialisedIndex {
  const out: SerialisedIndex = {};
  index.export((key, data) => {
    out[String(key)] = data;
  });
  return out;
}

export function importSearchIndex(data: SerialisedIndex): Document<SearchDoc> {
  const index = createSearchIndex();
  for (const [key, value] of Object.entries(data)) index.import(key, value);
  return index;
}

/** Ids of matching documents across both languages, best matches first. */
export function searchIds(index: Document<SearchDoc>, query: string, limit = 50): number[] {
  const ids = new Set<number>();
  for (const fieldResult of index.search(query, { limit })) {
    for (const id of fieldResult.result) ids.add(Number(id));
  }
  return [...ids];
}

export type NoteDoc = {
  id: number;
  notes: string;
};

/** Translator's notes live in their own index so readers only download it when they opt in. */
export function createNotesIndex(): Document<NoteDoc> {
  const encoder = new Encoder({ normalize: foldForSearch, dedupe: false });
  return new Document<NoteDoc>({
    document: { id: "id", index: [{ field: "notes", tokenize: "forward", encoder }] },
  });
}

export function exportNotesIndex(index: Document<NoteDoc>): SerialisedIndex {
  const out: SerialisedIndex = {};
  index.export((key, data) => {
    out[String(key)] = data;
  });
  return out;
}

export function importNotesIndex(data: SerialisedIndex): Document<NoteDoc> {
  const index = createNotesIndex();
  for (const [key, value] of Object.entries(data)) index.import(key, value);
  return index;
}

export function searchNoteIds(index: Document<NoteDoc>, query: string, limit = 50): number[] {
  const ids = new Set<number>();
  for (const fieldResult of index.search(query, { limit })) {
    for (const id of fieldResult.result) ids.add(Number(id));
  }
  return [...ids];
}

/**
 * A window of the note around the first word matching the query, or the start
 * of the note when no word matches. Words are compared folded, so the window
 * is cut from the original text.
 */
export function noteSnippet(note: string, query: string, maxLength = 90): string {
  const flat = note.replace(/\s+/g, " ").trim();
  const wanted = foldForSearch(query).split(/\s+/).filter(Boolean);
  const words = flat.split(" ");
  const hit = words.findIndex((word) => {
    const folded = foldForSearch(word);
    return wanted.some((w) => folded.startsWith(w));
  });
  if (hit < 0) return clip(flat, maxLength);
  let start = hit;
  let length = words[hit]!.length;
  while (start > 0 && length + words[start - 1]!.length + 1 <= maxLength / 3) {
    start -= 1;
    length += words[start]!.length + 1;
  }
  const text = clip(words.slice(start).join(" "), maxLength);
  return start > 0 ? `…${text}` : text;
}

function clip(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const space = cut.lastIndexOf(" ");
  return `${(space > maxLength / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
}
