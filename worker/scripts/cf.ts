/**
 * Runs the cf CLI in the Worker package, and D1 statements and queries through it.
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { DATABASES } from "../d1.ts";

const workerDir = resolve(import.meta.dir, "..");
const cfBin = join(dirname(Bun.resolveSync("cf/package.json", workerDir)), "bin", "cf");

/**
 * Runs cf and returns its stdout when captured. cf cannot load
 * cloudflare.config.ts on Bun, so it runs on the Node on PATH.
 */
export function cf(args: readonly string[], options: { capture?: boolean } = {}): string {
  const proc = Bun.spawnSync(["node", cfBin, ...args], {
    cwd: workerDir,
    stdin: "inherit",
    stdout: options.capture ? "pipe" : "inherit",
    stderr: "inherit",
  });
  if (proc.exitCode !== 0)
    throw new Error(`cf ${args.slice(0, 2).join(" ")} failed (${proc.exitCode})`);
  return proc.stdout?.toString() ?? "";
}

/** A D1 database: the local one `cf dev` uses, or a remote one. */
export type D1Target = { id: string; local: boolean };

/** Reads `--local | --remote` and `--preview` from the arguments; undefined without either of the first two. */
export function d1Target(args: readonly string[]): D1Target | undefined {
  const local = args.includes("--local");
  if (!local && !args.includes("--remote")) return undefined;
  const database = args.includes("--preview") ? DATABASES.preview : DATABASES.production;
  return { id: database.id, local };
}

function d1Args(command: readonly string[], target: D1Target): string[] {
  return ["d1", ...command, target.id, ...(target.local ? ["--local"] : [])];
}

/** Applies the migrations in worker/migrations that the database has not had. */
export function applyMigrations(target: D1Target): void {
  cf(d1Args(["migrations", "apply"], target));
}

/** Runs the statements as one batch, which D1 applies as a transaction. */
export function execute(target: D1Target, statements: readonly string[]): void {
  const dir = mkdtempSync(join(tmpdir(), "hikam-d1-"));
  const path = join(dir, "batch.json");
  writeFileSync(path, JSON.stringify(statements.map((sql) => ({ sql }))));
  try {
    cf([...d1Args(["raw"], target), "--quiet", "--batch", `@${path}`], { capture: true });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Runs one query and returns its rows as objects. */
export function query<T>(target: D1Target, sql: string): T[] {
  const output = cf([...d1Args(["raw"], target), "--quiet", "--sql", sql], { capture: true });
  const [result] = JSON.parse(output) as Array<{
    results: { columns: string[]; rows: unknown[][] };
  }>;
  if (!result) return [];
  const { columns, rows } = result.results;
  return rows.map((row) => Object.fromEntries(columns.map((c, i) => [c, row[i]])) as T);
}
