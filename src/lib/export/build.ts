import { z } from "zod";
import { COMMENTARY_FILE_SCHEMA, commentaryFilePath, hikmahId } from "../commentary/files.ts";
import { CommentaryFileSchema, ReviewResolutionRecordSchema } from "../../schema/commentary.ts";
import { GlossaryFileSchema, type GlossaryTermInput } from "../../schema/glossary.ts";
import { HikamFileSchema, type HikmahInput } from "../../schema/hikmah.ts";

/** Rows read from D1 by scripts/export-d1.ts; JSON columns arrive as strings. */
export type D1Rows = {
  revisions: Array<{ hikmah_id: string; lang: string; text: string; translator: string | null }>;
  glossary: Array<{
    slug: string;
    arabic: string;
    transliteration: string;
    rendering: string;
    note: string | null;
  }>;
  commentaries: Array<{
    id: string;
    hikmah_id: string;
    work_id: string;
    position: number;
    kind: string;
    anchors: string | null;
    body: string;
    created_at: number;
  }>;
  resolutions: Array<{ id: string; resolution: string | null; resolved_at: number }>;
  /** The newest translator's note per aphorism; null where it was removed. */
  notes: Array<{ hikmah_id: string; note: string | null }>;
};

export type RepoData = {
  arabicSource: string;
  hikam: readonly HikmahInput[];
  glossaryTerms: readonly GlossaryTermInput[];
};

/**
 * The data modules that carry the site's edits back into the repository, as
 * unformatted TypeScript or JSON keyed by path (run oxfmt on them). The output depends
 * only on the data, never on row order, so exporting twice changes nothing.
 * Every module is validated with its zod schema before it is returned.
 */
export function buildExport(rows: D1Rows, repo: RepoData): Record<string, string> {
  const hikam = applyNotes(applyRevisions(repo.hikam, rows.revisions), rows.notes);
  HikamFileSchema.parse({ arabicSource: repo.arabicSource, hikam });

  const glossaryTerms = mergeGlossary(repo.glossaryTerms, rows.glossary);
  GlossaryFileSchema.parse({ terms: glossaryTerms });

  const commentaryFiles = commentaryFilesFrom(rows.commentaries);

  const reviewResolutions = rows.resolutions
    .map((r) => ({ id: r.id, resolution: r.resolution, resolvedAt: r.resolved_at }))
    .toSorted((a, b) => compare(a.id, b.id));
  z.array(ReviewResolutionRecordSchema).parse(reviewResolutions);

  return {
    "data/hikam.ts": module('import type { HikmahInput } from "../src/schema/hikmah.ts";', [
      ["arabicSource", repo.arabicSource, null],
      ["hikam", hikam, "readonly HikmahInput[]"],
    ]),
    "data/glossary.ts": module(
      'import type { GlossaryTermInput } from "../src/schema/glossary.ts";',
      [["glossaryTerms", glossaryTerms, "readonly GlossaryTermInput[]"]],
    ),
    ...commentaryFiles,
    "data/review-resolutions.ts": module(
      'import type { ReviewResolutionRecordInput } from "../src/schema/commentary.ts";',
      [["reviewResolutions", reviewResolutions, "readonly ReviewResolutionRecordInput[]"]],
    ),
  };
}

/**
 * A file in data/commentaries/ for each work D1 holds segments of, replacing
 * the repository's: D1 is seeded from these files, so it holds every segment
 * of a work and what the site removed is gone. Positions are renumbered from
 * zero in their order.
 */
function commentaryFilesFrom(rows: D1Rows["commentaries"]): Record<string, string> {
  const works = new Map<string, Map<number, D1Rows["commentaries"]>>();
  for (const row of rows) {
    const aphorisms = works.get(row.work_id) ?? new Map<number, D1Rows["commentaries"]>();
    const n = Number(row.hikmah_id.slice("hikmah-".length));
    if (row.hikmah_id !== hikmahId(n))
      throw new Error(`${row.id}: unknown aphorism ${row.hikmah_id}`);
    aphorisms.set(n, [...(aphorisms.get(n) ?? []), row]);
    works.set(row.work_id, aphorisms);
  }
  const files: Record<string, string> = {};
  for (const [workId, aphorisms] of works) {
    const file = {
      $schema: COMMENTARY_FILE_SCHEMA,
      workId,
      aphorisms: Object.fromEntries(
        [...aphorisms]
          .toSorted(([a], [b]) => a - b)
          .map(([n, segments]) => [
            String(n),
            segments
              .toSorted(
                (a, b) =>
                  a.position - b.position || a.created_at - b.created_at || compare(a.id, b.id),
              )
              .map((r, position) => ({
                id: r.id,
                kind: r.kind,
                position,
                anchors: r.anchors === null ? null : JSON.parse(r.anchors),
                body: JSON.parse(r.body),
              })),
          ]),
      ),
    };
    // Validated, but written as built: the schema's output orders a segment's keys otherwise.
    CommentaryFileSchema.parse(file);
    files[commentaryFilePath(workId)] = `${JSON.stringify(file, null, 2)}\n`;
  }
  return files;
}

/** Code-unit order, so the result never depends on the machine's locale. */
function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function module(header: string, exports: Array<[string, unknown, string | null]>): string {
  const body = exports.map(([name, value, type]) => {
    const json = JSON.stringify(value, null, 2);
    return `export const ${name} = ${json}${type === null ? "" : ` satisfies ${type}`};\n`;
  });
  return `${header}\n\n${body.join("\n")}`;
}

/** The newest site revision replaces the repository text. */
function applyRevisions(
  hikam: readonly HikmahInput[],
  revisions: D1Rows["revisions"],
): HikmahInput[] {
  const latest = new Map(revisions.map((r) => [`${r.hikmah_id}/${r.lang}`, r]));
  return hikam.map((entry) => {
    const ar = latest.get(`${entry.id}/ar`);
    const en = latest.get(`${entry.id}/en`);
    if (!ar && !en) return entry;
    const next = structuredClone(entry) as HikmahInput;
    if (ar) next.arabic = ar.text;
    if (en) {
      const translator = en.translator ?? entry.english?.translator;
      if (translator === undefined) {
        throw new Error(`${entry.id}: the English revision names no translator`);
      }
      next.english = entry.english
        ? { ...entry.english, text: en.text, translator }
        : { text: en.text, translator, terms: [] };
    }
    return next;
  });
}

/** The newest site note replaces the repository's; a null note removes it. */
function applyNotes(hikam: HikmahInput[], notes: D1Rows["notes"]): HikmahInput[] {
  const latest = new Map(notes.map((n) => [n.hikmah_id, n.note]));
  return hikam.map((entry) => {
    if (!latest.has(entry.id)) return entry;
    const note = latest.get(entry.id) ?? null;
    if (entry.english === null) {
      if (note === null) return entry;
      throw new Error(`${entry.id}: a translator's note needs an English translation`);
    }
    // Rebuilt in schema key order so the module stays in its fixed shape.
    const { text, translator, terms, source } = entry.english;
    return {
      ...entry,
      english: {
        text,
        translator,
        ...(note === null ? {} : { notes: note }),
        terms,
        ...(source === undefined ? {} : { source }),
      },
    };
  });
}

/** Terms edited or created on the site replace or join the repository's, ordered by slug. */
function mergeGlossary(
  repo: readonly GlossaryTermInput[],
  site: D1Rows["glossary"],
): GlossaryTermInput[] {
  const bySlug = new Map(repo.map((t) => [t.slug, t]));
  for (const t of site) {
    bySlug.set(t.slug, {
      slug: t.slug,
      arabic: t.arabic,
      transliteration: t.transliteration,
      rendering: t.rendering,
      ...(t.note === null ? {} : { note: t.note }),
    });
  }
  return [...bySlug.values()].toSorted((a, b) => compare(a.slug, b.slug));
}
