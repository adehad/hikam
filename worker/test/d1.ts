import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { bindings } from "cf/config";
import { Miniflare } from "miniflare";

const MIGRATIONS = resolve(import.meta.dir, "../migrations");

/** An in-memory local D1, the one cf itself runs: cf has no API for using it from a test. */
export async function localD1(): Promise<{ db: D1Database; dispose: () => Promise<void> }> {
  const miniflare = new Miniflare({
    workers: [
      {
        config: {
          name: "hikam",
          compatibilityDate: "2026-11-20",
          env: { DB: bindings.d1() },
          manifest: {
            mainModule: "index.js",
            modules: { "index.js": { type: "esm", contents: "export default {};" } },
          },
        },
      },
    ],
  });
  const db = (await miniflare.getD1Database("DB")) as D1Database;
  return { db, dispose: () => miniflare.dispose() };
}

/** Splits a SQL file into statements; D1 prepares one statement at a time. */
export function splitStatements(sql: string): string[] {
  return sql
    .replace(/^\s*--.*$/gm, "")
    .split(/;\s*$/m)
    .map((s) => s.trim())
    .filter((s) => s !== "");
}

/** Runs the statements in one batch, so in one transaction, as cf applies a migration. */
export async function runSql(db: D1Database, statements: readonly string[]): Promise<void> {
  await db.batch(statements.map((s) => db.prepare(s)));
}

export function migrations(): string[] {
  return readdirSync(MIGRATIONS).toSorted();
}

export function migrationSql(file: string): string[] {
  return splitStatements(readFileSync(resolve(MIGRATIONS, file), "utf8"));
}

/** Applies every migration in order, each in its own transaction. */
export async function migrate(db: D1Database): Promise<void> {
  for (const file of migrations()) {
    // Each migration depends on the ones before it.
    // oxlint-disable-next-line no-await-in-loop
    await runSql(db, migrationSql(file));
  }
}
