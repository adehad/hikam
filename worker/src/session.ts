import { toBase64 } from "./password.ts";

export const SESSION_COOKIE = "hikam_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export function newSessionToken(): string {
  return toBase64(crypto.getRandomValues(new Uint8Array(32)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return toBase64(new Uint8Array(digest));
}

export async function createSession(db: D1Database, now: number): Promise<string> {
  const token = newSessionToken();
  await db
    .prepare("INSERT INTO sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)")
    .bind(await hashToken(token), now, now + SESSION_TTL_SECONDS)
    .run();
  return token;
}

export async function isValidSession(db: D1Database, token: string, now: number): Promise<boolean> {
  const row = await db
    .prepare("SELECT 1 FROM sessions WHERE token_hash = ? AND expires_at > ?")
    .bind(await hashToken(token), now)
    .first();
  return row !== null;
}

export async function deleteSession(db: D1Database, token: string): Promise<void> {
  await db
    .prepare("DELETE FROM sessions WHERE token_hash = ?")
    .bind(await hashToken(token))
    .run();
}
