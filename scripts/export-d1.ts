/**
 * Carry the site's edits from D1 back into the repository: base-text
 * revisions and translator's notes into data/hikam.ts, glossary terms edited on the site into
 * data/glossary.ts, each work's commentary segments into data/commentaries/,
 * and review resolutions into their own module. Review the diff and commit it like any other change.
 *
 * Usage: bun scripts/export-d1.ts --local | --remote [--preview]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { glossaryTerms } from "../data/glossary.ts";
import { arabicSource, hikam } from "../data/hikam.ts";
import { buildExport, type D1Rows } from "../src/lib/export/build.ts";
import { d1Target, query } from "../worker/scripts/cf.ts";

const QUERIES: Record<keyof D1Rows, string> = {
  revisions: `SELECT r.hikmah_id, r.lang, r.text, r.translator FROM base_text_revisions r
    WHERE r.id = (SELECT max(id) FROM base_text_revisions
      WHERE hikmah_id = r.hikmah_id AND lang = r.lang)`,
  glossary:
    "SELECT slug, arabic, transliteration, rendering, note FROM glossary_terms WHERE site_edited = 1",
  commentaries:
    "SELECT id, hikmah_id, work_id, position, kind, anchors, body, created_at FROM commentaries",
  resolutions:
    "SELECT id, resolution, resolved_at FROM review_questions WHERE resolved_at IS NOT NULL",
  notes: `SELECT n.hikmah_id, n.note FROM translator_note_revisions n
    WHERE n.id = (SELECT max(id) FROM translator_note_revisions WHERE hikmah_id = n.hikmah_id)`,
};

const root = resolve(import.meta.dir, "..");

/** The oxfmt the pre-commit hook pins, so the export formats exactly as the hook does. */
function pinnedOxfmt(): string {
  const config = readFileSync(resolve(root, ".pre-commit-config.yaml"), "utf8");
  const pin = /\boxfmt@\d+\.\d+\.\d+/.exec(config)?.[0];
  if (pin === undefined) throw new Error("no pinned oxfmt in .pre-commit-config.yaml");
  return pin;
}

const oxfmt = pinnedOxfmt();

export function format(path: string, source: string): string {
  const proc = Bun.spawnSync(["bunx", oxfmt, `--stdin-filepath=${path}`], {
    cwd: root,
    stdin: new TextEncoder().encode(source),
    stderr: "inherit",
  });
  if (proc.exitCode !== 0) throw new Error(`oxfmt failed on ${path}`);
  return proc.stdout.toString();
}

function readOrEmpty(path: string): string {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return "";
  }
}

if (import.meta.main) {
  const target = d1Target(process.argv.slice(2));
  if (target === undefined) {
    console.error("Usage: bun scripts/export-d1.ts --local | --remote [--preview]");
    process.exit(2);
  }
  const rows: D1Rows = {
    revisions: query(target, QUERIES.revisions),
    glossary: query(target, QUERIES.glossary),
    commentaries: query(target, QUERIES.commentaries),
    resolutions: query(target, QUERIES.resolutions),
    notes: query(target, QUERIES.notes),
  };
  const files = buildExport(rows, { arabicSource, hikam, glossaryTerms });
  for (const [path, source] of Object.entries(files)) {
    const absolute = resolve(root, path);
    const formatted = format(path, source);
    const changed = readOrEmpty(absolute) !== formatted;
    if (changed) writeFileSync(absolute, formatted);
    console.log(`${changed ? "updated  " : "unchanged"} ${path}`);
  }
}
