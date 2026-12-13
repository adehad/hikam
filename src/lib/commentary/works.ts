import { commentaryWorks as entries } from "../../../data/commentary-works.ts";
import {
  CommentaryWorksFileSchema,
  type Commentator,
  type CommentaryWork,
} from "../../schema/commentary-work.ts";
import { sourceById } from "../sources/sources.ts";

export const commentaryWorks: readonly CommentaryWork[] = CommentaryWorksFileSchema.parse({
  works: entries,
}).works;
for (const work of commentaryWorks)
  work.commentator.bioSources.forEach((ref) => sourceById(ref.source));

/** Fragment id of a commentator's biography on the commentators page. */
export function bioAnchor(work: Pick<CommentaryWork, "id">): string {
  return `bio-${work.id}`;
}

/** Hijri then Common Era, the way the sources give dates: "733–792/1333–1390". */
export function formatLifespan({ born, died }: Commentator): string {
  if (born === undefined) return `d. ${died.ah}/${died.ce}`;
  const circa = born.circa ? "c. " : "";
  if (born.ah === undefined) return `${circa}${born.ce}–${died.ah}/${died.ce}`;
  return `${circa}${born.ah}–${died.ah}/${born.ce}–${died.ce}`;
}

export function formatDeath({ died }: Commentator): string {
  return `d. ${died.ah}/${died.ce}`;
}

export const LANGUAGE_NAMES = { ar: "Arabic", en: "English" } as const;
