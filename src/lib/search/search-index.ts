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
