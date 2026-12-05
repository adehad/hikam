import { glossaryTerms } from "../../../data/glossary.ts";
import { GlossaryFileSchema, type GlossaryTerm } from "../../schema/glossary.ts";
import { hikam } from "../hikam/data.ts";
import { foldLatin } from "../text/latin.ts";

export const glossary: readonly GlossaryTerm[] = GlossaryFileSchema.parse({
  terms: glossaryTerms,
}).terms.toSorted((a, b) =>
  foldLatin(a.transliteration).localeCompare(foldLatin(b.transliteration)),
);

const slugs = new Set(glossary.map((t) => t.slug));
for (const h of hikam) {
  for (const { slug } of h.english?.terms ?? []) {
    if (!slugs.has(slug))
      throw new Error(`aphorism ${h.number} uses unknown glossary term ${slug}`);
  }
}

/** One English rendering of a term and the aphorisms whose translation uses it. */
export interface TermRendering {
  rendering: string;
  numbers: number[];
}

/** Renderings of each term across the translation, most used first, keyed by slug. */
export function termUsage(): Map<string, TermRendering[]> {
  const bySlug = new Map<string, Map<string, number[]>>();
  for (const h of hikam) {
    for (const { slug, rendering } of h.english?.terms ?? []) {
      const renderings = bySlug.get(slug) ?? new Map<string, number[]>();
      renderings.set(rendering, [...(renderings.get(rendering) ?? []), h.number]);
      bySlug.set(slug, renderings);
    }
  }
  return new Map(
    [...bySlug].map(([slug, renderings]) => [
      slug,
      [...renderings]
        .map(([rendering, numbers]) => ({ rendering, numbers }))
        .toSorted((a, b) => b.numbers.length - a.numbers.length),
    ]),
  );
}
