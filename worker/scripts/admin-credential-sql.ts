/**
 * Store the master password hash in D1. Reads the password from MASTER_PASSWORD
 * and never prints it.
 *
 * Usage: MASTER_PASSWORD=... bun worker/scripts/admin-credential-sql.ts [--local | --remote] [--preview]
 * Without --local or --remote it prints the SQL instead of running it.
 * --preview targets the preview database.
 */
import { hashPassword } from "../src/password.ts";
import { d1Target, execute } from "./cf.ts";

export const MIN_PASSWORD_LENGTH = 12;

export async function adminCredentialSql(password: string, now: number): Promise<string> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`MASTER_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  const h = await hashPassword(password);
  // Values are base64 and integers, so they cannot break out of the string literals.
  return `INSERT INTO admin_credential (id, algorithm, iterations, salt, hash, updated_at)
VALUES (1, '${h.algorithm}', ${h.iterations}, '${h.salt}', '${h.hash}', ${now})
ON CONFLICT (id) DO UPDATE SET algorithm = excluded.algorithm, iterations = excluded.iterations,
  salt = excluded.salt, hash = excluded.hash, updated_at = excluded.updated_at;
`;
}

if (import.meta.main) {
  const password = process.env["MASTER_PASSWORD"];
  if (!password) throw new Error("MASTER_PASSWORD is not set");
  const sql = await adminCredentialSql(password, Math.floor(Date.now() / 1000));
  const target = d1Target(process.argv.slice(2));
  if (target === undefined) process.stdout.write(sql);
  else execute(target, [sql]);
}
