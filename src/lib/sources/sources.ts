import { sources as entries } from "../../../data/sources.ts";
import { SourcesFileSchema, type Source, type SourceRef } from "../../schema/source.ts";

export const sources: readonly Source[] = SourcesFileSchema.parse({ sources: entries }).sources;

const byId = new Map(sources.map((s) => [s.id, s]));

/** The entry a reference names; a reference to no entry is a data error. */
export function sourceById(id: string): Source {
  const source = byId.get(id);
  if (!source) throw new Error(`no source "${id}" in data/sources.ts`);
  return source;
}

/** Fragment id of an entry in a page's list of sources. */
export function sourceAnchor(id: string): string {
  return `source-${id}`;
}

/** Sorted by author, ignoring the article and diacritics, as a bibliography is. */
function sortKey(source: Source): string {
  return source.short
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^al-/, "")
    .replace(/[ʿʾ*]/g, "")
    .toLowerCase();
}

/** The entries the references cite, each once, in bibliography order. */
export function bibliography(refs: Iterable<Pick<SourceRef, "source">>): Source[] {
  const ids = new Set([...refs].map((ref) => ref.source));
  return [...ids].map(sourceById).toSorted((a, b) => sortKey(a).localeCompare(sortKey(b)));
}
