/**
 * Load the repository's glossary, per-aphorism review questions and commentary
 * segments into D1. Reseeding updates wording but keeps what the site owns:
 * resolutions of questions, glossary terms edited on the site, and a work's
 * segments on any aphorism where the site already has some.
 *
 * Usage: bun worker/scripts/seed-sql.ts [--local | --remote] [--preview]
 * Without --local or --remote it prints the SQL instead of running it.
 * --preview targets the preview database.
 */
import { resolve } from "node:path";
import { glossaryTerms } from "../../data/glossary.ts";
import { reviewQuestions } from "../../data/review-questions.ts";
import { hikmahId, readCommentaryFiles } from "../../src/lib/commentary/files.ts";
import type { CommentaryFile, FileSegment } from "../../src/schema/commentary.ts";
import {
  docText,
  quranReferenceId,
  quranVerses,
  termSlugs,
} from "../../src/schema/commentary-doc.ts";
import { GlossaryFileSchema, type GlossaryTermInput } from "../../src/schema/glossary.ts";
import { ReviewQuestionsFileSchema, type ReviewQuestionsInput } from "../../src/schema/review.ts";
import { d1Target, execute } from "./cf.ts";

/** SQLite string literals have no escapes besides a doubled quote. */
function literal(value: string | null | undefined): string {
  if (value === null || value === undefined) return "NULL";
  if (value.includes("\0")) throw new Error("NUL in seed text");
  return `'${value.replaceAll("'", "''")}'`;
}

/** One statement per term. */
export function glossarySql(terms: readonly GlossaryTermInput[], now: number): string[] {
  return GlossaryFileSchema.parse({ terms }).terms.map(
    (t) =>
      `INSERT INTO glossary_terms (slug, arabic, transliteration, rendering, note, created_at, updated_at)
VALUES (${literal(t.slug)}, ${literal(t.arabic)}, ${literal(t.transliteration)}, ${literal(t.rendering)}, ${literal(t.note)}, ${now}, ${now})
ON CONFLICT (slug) DO UPDATE SET arabic = excluded.arabic, transliteration = excluded.transliteration,
  rendering = excluded.rendering, note = excluded.note, updated_at = excluded.updated_at
WHERE glossary_terms.site_edited = 0;
`,
  );
}

/** One statement per question. */
export function reviewQuestionsSql(input: ReviewQuestionsInput, now: number): string[] {
  const file = ReviewQuestionsFileSchema.parse(input);
  const rows = Object.entries(file.aphorisms).flatMap(([n, { questions }]) =>
    questions.map((q, position) => ({
      ...q,
      hikmahId: hikmahId(n),
      position,
    })),
  );
  return rows.map(
    (q) =>
      `INSERT INTO review_questions (id, hikmah_id, position, topic, question, options, updated_at)
VALUES (${literal(q.id)}, ${literal(q.hikmahId)}, ${q.position}, ${literal(q.topic)}, ${literal(q.question)}, ${literal(JSON.stringify(q.options))}, ${now})
ON CONFLICT (id) DO UPDATE SET hikmah_id = excluded.hikmah_id, position = excluded.position,
  topic = excluded.topic, question = excluded.question, options = excluded.options,
  updated_at = excluded.updated_at;
`,
  );
}

/**
 * One statement per aphorism of each work, inserting its segments only where
 * D1 has none of that work on the aphorism, so edits made on the site stand.
 * Glossary terms and Qur'an passages are linked while the stored body is still
 * the file's.
 */
export function commentariesSql(files: readonly CommentaryFile[], now: number): string[] {
  return files.flatMap((file) =>
    Object.entries(file.aphorisms).flatMap(([n, segments]) => {
      const hikmah = literal(hikmahId(n));
      const work = literal(file.workId);
      const rows = segments.map((s) => {
        const anchors = s.anchors === null ? "NULL" : literal(JSON.stringify(s.anchors));
        return `(${literal(s.id)}, ${hikmah}, ${work}, ${s.position}, ${literal(s.kind)}, ${anchors}, ${literal(JSON.stringify(s.body))}, ${literal(docText(s.body))}, ${now}, ${now})`;
      });
      const insert = `INSERT INTO commentaries
  (id, hikmah_id, work_id, position, kind, anchors, body, body_text, created_at, updated_at)
SELECT * FROM (VALUES ${rows.join(",\n  ")})
WHERE NOT EXISTS (SELECT 1 FROM commentaries WHERE hikmah_id = ${hikmah} AND work_id = ${work})
ON CONFLICT (id) DO NOTHING;
`;
      return [insert].concat(segments.flatMap((s) => linkSql(s.id, s.body)));
    }),
  );
}

/** The worker's link rows for a segment, kept to a body the site has not changed. */
function linkSql(id: string, body: FileSegment["body"]): string[] {
  const unchanged = `EXISTS (SELECT 1 FROM commentaries WHERE id = ${literal(id)} AND body = ${literal(JSON.stringify(body))})`;
  const terms = termSlugs(body).map(
    (slug) => `INSERT INTO commentary_terms (commentary_id, term_slug)
SELECT ${literal(id)}, ${literal(slug)} WHERE ${unchanged}
ON CONFLICT DO NOTHING;
`,
  );
  const verses = quranVerses(body).flatMap((q) => {
    const ref = quranReferenceId(q);
    return [
      `INSERT INTO quran_references (id, surah, ayah_start, ayah_end, arabic, translation)
SELECT ${literal(ref)}, ${q.surah}, ${q.ayahStart}, ${q.ayahEnd}, ${literal(q.verses.join(" "))}, ${literal(q.translation)}
WHERE ${unchanged}
ON CONFLICT (id) DO NOTHING;
`,
      `INSERT INTO commentary_quran_references (commentary_id, quran_reference_id)
SELECT ${literal(id)}, ${literal(ref)} WHERE ${unchanged}
ON CONFLICT DO NOTHING;
`,
    ];
  });
  return [...terms, ...verses];
}

if (import.meta.main) {
  const now = Math.floor(Date.now() / 1000);
  const statements = [
    ...glossarySql(glossaryTerms, now),
    ...reviewQuestionsSql(reviewQuestions, now),
    ...commentariesSql(readCommentaryFiles(resolve(import.meta.dir, "../..")), now),
  ];
  const target = d1Target(process.argv.slice(2));
  if (target === undefined) process.stdout.write(statements.join(""));
  else execute(target, statements);
}
