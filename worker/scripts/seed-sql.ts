/**
 * Load the repository's glossary and per-aphorism review questions into D1. Reseeding
 * updates wording but keeps what the site owns: resolutions of questions, and
 * glossary terms edited on the site.
 *
 * Usage: bun worker/scripts/seed-sql.ts [--local | --remote] [--preview]
 * Without --local or --remote it prints the SQL instead of running it.
 * --preview targets the preview database.
 */
import { glossaryTerms } from "../../data/glossary.ts";
import { reviewQuestions } from "../../data/review-questions.ts";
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
      hikmahId: `hikmah-${n.padStart(3, "0")}`,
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

if (import.meta.main) {
  const now = Math.floor(Date.now() / 1000);
  const statements = [
    ...glossarySql(glossaryTerms, now),
    ...reviewQuestionsSql(reviewQuestions, now),
  ];
  const target = d1Target(process.argv.slice(2));
  if (target === undefined) process.stdout.write(statements.join(""));
  else execute(target, statements);
}
