/**
 * Failed logins allowed per client within the window. Counted in D1 rather than
 * the Workers rate-limit binding because that binding is per data centre and
 * eventually consistent, which a password guesser can spread across.
 */
export const MAX_FAILED_LOGINS = 5;
export const LOGIN_WINDOW_SECONDS = 15 * 60;

export async function isLoginBlocked(
  db: D1Database,
  client: string,
  now: number,
): Promise<boolean> {
  const row = await db
    .prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE client = ? AND attempted_at > ?")
    .bind(client, now - LOGIN_WINDOW_SECONDS)
    .first<{ n: number }>();
  return (row?.n ?? 0) >= MAX_FAILED_LOGINS;
}

export async function recordFailedLogin(
  db: D1Database,
  client: string,
  now: number,
): Promise<void> {
  await db.batch([
    db.prepare("INSERT INTO login_attempts (client, attempted_at) VALUES (?, ?)").bind(client, now),
    db
      .prepare("DELETE FROM login_attempts WHERE attempted_at <= ?")
      .bind(now - LOGIN_WINDOW_SECONDS),
  ]);
}

export async function clearFailedLogins(db: D1Database, client: string): Promise<void> {
  await db.prepare("DELETE FROM login_attempts WHERE client = ?").bind(client).run();
}
