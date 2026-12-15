/**
 * Apply the D1 migrations in worker/migrations.
 *
 * Usage: bun worker/scripts/migrate.ts --local | --remote [--preview]
 * --preview targets the preview database.
 */
import { applyMigrations, d1Target } from "./cf.ts";

const target = d1Target(process.argv.slice(2));
if (target === undefined) {
  console.error("Usage: bun worker/scripts/migrate.ts --local | --remote [--preview]");
  process.exit(2);
}
applyMigrations(target);
