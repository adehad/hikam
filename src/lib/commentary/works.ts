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

/**
 * The site's own ḥawāshī: notes on words of the aphorism, written in the
 * editor and shown in the page's margin. Its segments are stored with the
 * works' but it has no entry in data/commentary-works.ts, and holds notes only.
 */
export const HAWASHI = "hawashi";
if (commentaryWorks.some((w) => w.id === HAWASHI)) {
  throw new Error(`"${HAWASHI}" is the site's ḥawāshī, not a work id for data/commentary-works.ts`);
}

const WORK_IDS = new Set([HAWASHI, ...commentaryWorks.map((w) => w.id)]);

export function isWorkId(id: string): boolean {
  return WORK_IDS.has(id);
}

export function workById(id: string): CommentaryWork | undefined {
  return commentaryWorks.find((w) => w.id === id);
}

/** Whether the site has the work's commentary on this aphorism, or has yet to prepare it. */
export function covers(work: Pick<CommentaryWork, "coverage">, aphorism: number): boolean {
  const { coverage } = work;
  return coverage === undefined || (aphorism >= coverage.first && aphorism <= coverage.last);
}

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
