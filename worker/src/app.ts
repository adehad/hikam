import { Hono, type Context, type MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { z } from "zod";
import { verifyPassword, type PasswordHash } from "./password.ts";
import { clearFailedLogins, isLoginBlocked, recordFailedLogin } from "./rate-limit.ts";
import { LanguageSchema, type Language } from "../../src/schema/anchor.ts";
import { WorkIdSchema } from "../../src/schema/commentary.ts";
import { HikmahSchema } from "../../src/schema/hikmah.ts";
import {
  SlugSchema,
  docText,
  quranVerses,
  termSlugs,
  type CommentaryDoc,
  type QuranVerseAttrs,
} from "../../src/schema/commentary-doc.ts";
import {
  BaseTextInputSchema,
  CommentaryInputSchema,
  type CommentaryInput,
  GlossaryTermInputSchema,
  HikmahIdSchema,
  LoginSchema,
  ReviewResolutionSchema,
  SegmentOrderSchema,
  TranslatorNoteInputSchema,
} from "./schemas.ts";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  createSession,
  deleteSession,
  isValidSession,
} from "./session.ts";

export type Bindings = { DB: D1Database };
type Env = { Bindings: Bindings };

export type AppOptions = {
  /** Seconds since the epoch. */
  now?: () => number;
  newId?: () => string;
};

export function createApp(options: AppOptions = {}): Hono<Env> {
  const now = options.now ?? (() => Math.floor(Date.now() / 1000));
  const newId = options.newId ?? shortId;
  const app = new Hono<Env>().basePath("/api");

  const sessionToken = (c: Context<Env>) => getCookie(c, SESSION_COOKIE, "host");

  /**
   * Writes need a session. The cookie is SameSite=Strict; the Origin check is a
   * second line against cross-site requests.
   */
  const requireAdmin: MiddlewareHandler<Env> = async (c, next) => {
    const origin = c.req.header("Origin");
    if (origin !== undefined && origin !== new URL(c.req.url).origin) {
      return c.json({ error: "cross-origin request" }, 403);
    }
    const token = sessionToken(c);
    if (token === undefined || !(await isValidSession(c.env.DB, token, now()))) {
      return c.json({ error: "not signed in" }, 401);
    }
    await next();
    return undefined;
  };

  app.onError((err, c) => {
    console.error(err);
    return c.json({ error: "internal error" }, 500);
  });

  app.post("/auth/login", async (c) => {
    const body = await parseJson(c, LoginSchema);
    if (!body.success) return c.json({ error: "password required" }, 400);
    const client = c.req.header("CF-Connecting-IP") ?? "unknown";
    const db = c.env.DB;
    if (await isLoginBlocked(db, client, now())) {
      return c.json({ error: "too many attempts, try again later" }, 429);
    }
    const stored = await db
      .prepare("SELECT algorithm, iterations, salt, hash FROM admin_credential WHERE id = 1")
      .first<PasswordHash>();
    if (stored === null || !(await verifyPassword(body.data.password, stored))) {
      await recordFailedLogin(db, client, now());
      return c.json({ error: "wrong password" }, 401);
    }
    await clearFailedLogins(db, client);
    setCookie(c, SESSION_COOKIE, await createSession(db, now()), {
      prefix: "host",
      httpOnly: true,
      secure: true,
      sameSite: "Strict",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    return c.json({ authenticated: true });
  });

  app.post("/auth/logout", async (c) => {
    const token = sessionToken(c);
    if (token !== undefined) await deleteSession(c.env.DB, token);
    deleteCookie(c, SESSION_COOKIE, { prefix: "host", path: "/", secure: true });
    return c.json({ authenticated: false });
  });

  app.get("/auth/session", async (c) => {
    const token = sessionToken(c);
    const authenticated = token !== undefined && (await isValidSession(c.env.DB, token, now()));
    return c.json({ authenticated });
  });

  app.get("/hikam/:hikmahId/commentaries", async (c) => {
    const hikmahId = HikmahIdSchema.safeParse(c.req.param("hikmahId"));
    if (!hikmahId.success) return c.json({ error: "unknown aphorism" }, 404);
    const { results } = await c.env.DB.prepare(
      `SELECT c.id, c.hikmah_id, c.work_id, c.position, c.kind, c.anchors, c.body, c.body_text,
         c.created_at, c.updated_at,
         (SELECT json_group_array(term_slug) FROM commentary_terms
            WHERE commentary_id = c.id) AS term_slugs,
         (SELECT json_group_array(quran_reference_id) FROM commentary_quran_references
            WHERE commentary_id = c.id) AS quran_reference_ids
       FROM commentaries c WHERE c.hikmah_id = ?
       ORDER BY c.work_id, c.position, c.created_at, c.id`,
    )
      .bind(hikmahId.data)
      .all<CommentaryRow>();
    return c.json({ works: groupByWork(results) });
  });

  app.post("/commentaries", requireAdmin, async (c) => {
    const input = await parseJson(c, CommentaryInputSchema);
    if (!input.success) return invalid(c, "invalid commentary", input.error);
    const id = newId();
    const t = now();
    const db = c.env.DB;
    const { hikmahId, workId, position, kind, body } = input.data;
    const saved = await batchWithLinks(db, [
      db
        .prepare(
          `INSERT INTO commentaries
             (id, hikmah_id, work_id, position, kind, anchors, body, body_text, created_at, updated_at)
           VALUES (?, ?, ?, coalesce(?, (SELECT coalesce(max(position) + 1, 0) FROM commentaries
             WHERE hikmah_id = ? AND work_id = ?)), ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          hikmahId,
          workId,
          position ?? null,
          hikmahId,
          workId,
          kind,
          anchorsJson(input.data),
          JSON.stringify(body),
          docText(body),
          t,
          t,
        ),
      ...linkStatements(db, id, body),
    ]);
    if (!saved) return c.json({ error: "unknown glossary term" }, 400);
    return c.json({ id }, 201);
  });

  app.put("/commentaries/:id", requireAdmin, async (c) => {
    const id = c.req.param("id");
    const input = await parseJson(c, CommentaryInputSchema);
    if (!input.success) return invalid(c, "invalid commentary", input.error);
    const db = c.env.DB;
    const exists = await db.prepare("SELECT 1 FROM commentaries WHERE id = ?").bind(id).first();
    if (exists === null) return c.json({ error: "not found" }, 404);
    const { hikmahId, workId, position, kind, body } = input.data;
    const saved = await batchWithLinks(db, [
      db
        .prepare(
          `UPDATE commentaries SET hikmah_id = ?, work_id = ?, position = coalesce(?, position),
             kind = ?, anchors = ?, body = ?, body_text = ?, updated_at = ?
           WHERE id = ?`,
        )
        .bind(
          hikmahId,
          workId,
          position ?? null,
          kind,
          anchorsJson(input.data),
          JSON.stringify(body),
          docText(body),
          now(),
          id,
        ),
      db.prepare("DELETE FROM commentary_terms WHERE commentary_id = ?").bind(id),
      db.prepare("DELETE FROM commentary_quran_references WHERE commentary_id = ?").bind(id),
      ...linkStatements(db, id, body),
    ]);
    if (!saved) return c.json({ error: "unknown glossary term" }, 400);
    return c.json({ id });
  });

  app.put("/hikam/:hikmahId/commentaries/:workId/order", requireAdmin, async (c) => {
    const hikmahId = HikmahIdSchema.safeParse(c.req.param("hikmahId"));
    const workId = WorkIdSchema.safeParse(c.req.param("workId"));
    if (!hikmahId.success || !workId.success) return c.json({ error: "not found" }, 404);
    const input = await parseJson(c, SegmentOrderSchema);
    if (!input.success) return invalid(c, "invalid order", input.error);
    const db = c.env.DB;
    const { results } = await db
      .prepare("SELECT id FROM commentaries WHERE hikmah_id = ? AND work_id = ?")
      .bind(hikmahId.data, workId.data)
      .all<{ id: string }>();
    const { ids } = input.data;
    const stored = new Set(results.map((r) => r.id));
    if (ids.length !== stored.size || !ids.every((id) => stored.has(id))) {
      return c.json(
        { error: "the order must list every segment of the work, and only those" },
        409,
      );
    }
    await db.batch(
      ids.map((id, position) =>
        db
          .prepare(
            "UPDATE commentaries SET position = ? WHERE id = ? AND hikmah_id = ? AND work_id = ?",
          )
          .bind(position, id, hikmahId.data, workId.data),
      ),
    );
    return c.body(null, 204);
  });

  app.delete("/commentaries/:id", requireAdmin, async (c) => {
    const result = await c.env.DB.prepare("DELETE FROM commentaries WHERE id = ?")
      .bind(c.req.param("id"))
      .run();
    if (!result.meta.changes) return c.json({ error: "not found" }, 404);
    return c.body(null, 204);
  });

  app.get("/glossary", async (c) => {
    const { results } = await c.env.DB.prepare(
      `SELECT g.slug, g.arabic, g.transliteration, g.rendering, g.note,
         (SELECT json_group_array(
              json_object('commentaryId', id, 'hikmahId', hikmah_id, 'workId', work_id))
            FROM (SELECT c.id, c.hikmah_id, c.work_id FROM commentary_terms ct
                    JOIN commentaries c ON c.id = ct.commentary_id
                    WHERE ct.term_slug = g.slug ORDER BY c.hikmah_id, c.id)) AS backlinks
       FROM glossary_terms g ORDER BY g.slug`,
    ).all<GlossaryRow & { backlinks: string }>();
    return c.json({
      terms: results.map((r) =>
        Object.assign(toGlossaryTerm(r), {
          backlinks: JSON.parse(r.backlinks) as Array<{
            commentaryId: string;
            hikmahId: string;
            workId: string;
          }>,
        }),
      ),
    });
  });

  app.put("/glossary/:slug", requireAdmin, async (c) => {
    const slug = SlugSchema.safeParse(c.req.param("slug"));
    if (!slug.success) return c.json({ error: "slug must be lowercase words joined by -" }, 400);
    const input = await parseJson(c, GlossaryTermInputSchema);
    if (!input.success) return invalid(c, "invalid term", input.error);
    const t = now();
    const term = input.data;
    await c.env.DB.prepare(
      `INSERT INTO glossary_terms
         (slug, arabic, transliteration, rendering, note, site_edited, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)
       ON CONFLICT (slug) DO UPDATE SET arabic = excluded.arabic,
         transliteration = excluded.transliteration, rendering = excluded.rendering,
         note = excluded.note, site_edited = 1, updated_at = excluded.updated_at`,
    )
      .bind(slug.data, term.arabic, term.transliteration, term.rendering, term.note ?? null, t, t)
      .run();
    return c.json({ slug: slug.data });
  });

  app.delete("/glossary/:slug", requireAdmin, async (c) => {
    const result = await c.env.DB.prepare("DELETE FROM glossary_terms WHERE slug = ?")
      .bind(c.req.param("slug"))
      .run();
    if (!result.meta.changes) return c.json({ error: "not found" }, 404);
    return c.body(null, 204);
  });

  app.get("/hikam/:hikmahId/text", async (c) => {
    const hikmahId = HikmahIdSchema.safeParse(c.req.param("hikmahId"));
    if (!hikmahId.success) return c.json({ error: "unknown aphorism" }, 404);
    const { results } = await c.env.DB.prepare(
      `SELECT r.id, r.lang, r.text, r.translator, r.note, r.created_at FROM base_text_revisions r
       WHERE r.hikmah_id = ? AND r.id = (SELECT max(id) FROM base_text_revisions
         WHERE hikmah_id = r.hikmah_id AND lang = r.lang)`,
    )
      .bind(hikmahId.data)
      .all<RevisionRow>();
    const latest = (lang: Language) => {
      const row = results.find((r) => r.lang === lang);
      return row === undefined ? null : toRevision(row);
    };
    const note = await c.env.DB.prepare(
      `SELECT note, created_at FROM translator_note_revisions
       WHERE hikmah_id = ? ORDER BY id DESC LIMIT 1`,
    )
      .bind(hikmahId.data)
      .first<{ note: string | null; created_at: number }>();
    return c.json({
      ar: latest("ar"),
      en: latest("en"),
      translatorNote: note === null ? null : { note: note.note, createdAt: note.created_at },
    });
  });

  app.put("/hikam/:hikmahId/translator-note", requireAdmin, async (c) => {
    const hikmahId = HikmahIdSchema.safeParse(c.req.param("hikmahId"));
    if (!hikmahId.success) return c.json({ error: "not found" }, 404);
    const input = await parseJson(c, TranslatorNoteInputSchema);
    if (!input.success) return invalid(c, "invalid note", input.error);
    const db = c.env.DB;
    const current = await db
      .prepare(
        `SELECT note FROM translator_note_revisions
         WHERE hikmah_id = ? ORDER BY id DESC LIMIT 1`,
      )
      .bind(hikmahId.data)
      .first<{ note: string | null }>();
    if (current !== null && current.note === input.data.note) {
      return c.json({ note: current.note, changed: false });
    }
    await db
      .prepare(
        "INSERT INTO translator_note_revisions (hikmah_id, note, created_at) VALUES (?, ?, ?)",
      )
      .bind(hikmahId.data, input.data.note, now())
      .run();
    return c.json({ note: input.data.note, changed: true }, 201);
  });

  app.get("/hikam/:hikmahId/text/:lang/history", requireAdmin, async (c) => {
    const hikmahId = HikmahIdSchema.safeParse(c.req.param("hikmahId"));
    const lang = LanguageSchema.safeParse(c.req.param("lang"));
    if (!hikmahId.success || !lang.success) return c.json({ error: "not found" }, 404);
    const { results } = await c.env.DB.prepare(
      `SELECT id, lang, text, translator, note, created_at FROM base_text_revisions
       WHERE hikmah_id = ? AND lang = ? ORDER BY id DESC`,
    )
      .bind(hikmahId.data, lang.data)
      .all<RevisionRow>();
    return c.json({ revisions: results.map(toRevision) });
  });

  app.post("/hikam/:hikmahId/text/:lang", requireAdmin, async (c) => {
    const hikmahId = HikmahIdSchema.safeParse(c.req.param("hikmahId"));
    const lang = LanguageSchema.safeParse(c.req.param("lang"));
    if (!hikmahId.success || !lang.success) return c.json({ error: "not found" }, 404);
    const input = await parseJson(c, BaseTextInputSchema);
    if (!input.success) return invalid(c, "invalid text", input.error);
    if (lang.data === "ar") {
      const arabic = HikmahSchema.shape.arabic.safeParse(input.data.text);
      if (!arabic.success) return invalid(c, "invalid Arabic", arabic.error);
    }
    const db = c.env.DB;
    const translator = lang.data === "ar" ? null : input.data.translator;
    const current = await db
      .prepare(
        `SELECT id, text, translator FROM base_text_revisions
         WHERE hikmah_id = ? AND lang = ? ORDER BY id DESC LIMIT 1`,
      )
      .bind(hikmahId.data, lang.data)
      .first<{ id: number; text: string; translator: string | null }>();
    if (current !== null && current.text === input.data.text && current.translator === translator) {
      return c.json({ id: current.id, changed: false });
    }
    const row = await db
      .prepare(
        `INSERT INTO base_text_revisions (hikmah_id, lang, text, translator, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .bind(hikmahId.data, lang.data, input.data.text, translator, input.data.note, now())
      .first<{ id: number }>();
    return c.json({ id: row?.id, changed: true }, 201);
  });

  app.get("/hikam/:hikmahId/review-questions", requireAdmin, async (c) => {
    const hikmahId = HikmahIdSchema.safeParse(c.req.param("hikmahId"));
    if (!hikmahId.success) return c.json({ error: "unknown aphorism" }, 404);
    const { results } = await c.env.DB.prepare(
      `SELECT id, topic, question, options, resolved_at, resolution FROM review_questions
       WHERE hikmah_id = ? ORDER BY position, id`,
    )
      .bind(hikmahId.data)
      .all<{
        id: string;
        topic: string;
        question: string;
        options: string;
        resolved_at: number | null;
        resolution: string | null;
      }>();
    return c.json({
      questions: results.map((r) => ({
        id: r.id,
        topic: r.topic,
        question: r.question,
        options: JSON.parse(r.options) as string[],
        resolvedAt: r.resolved_at,
        resolution: r.resolution,
      })),
    });
  });

  app.put("/review-questions/:id", requireAdmin, async (c) => {
    const input = await parseJson(c, ReviewResolutionSchema);
    if (!input.success) return invalid(c, "invalid resolution", input.error);
    const t = now();
    const result = await c.env.DB.prepare(
      "UPDATE review_questions SET resolved_at = ?, resolution = ?, updated_at = ? WHERE id = ?",
    )
      .bind(input.data.resolved ? t : null, input.data.resolution, t, c.req.param("id"))
      .run();
    if (!result.meta.changes) return c.json({ error: "not found" }, 404);
    return c.json({ resolved: input.data.resolved });
  });

  return app;
}

type CommentaryRow = {
  id: string;
  hikmah_id: string;
  work_id: string;
  position: number;
  kind: "prose" | "note";
  anchors: string | null;
  body: string;
  body_text: string;
  created_at: number;
  updated_at: number;
  term_slugs: string;
  quran_reference_ids: string;
};

type GlossaryRow = {
  slug: string;
  arabic: string;
  transliteration: string;
  rendering: string;
  note: string | null;
};

function toGlossaryTerm(row: GlossaryRow) {
  return {
    slug: row.slug,
    arabic: row.arabic,
    transliteration: row.transliteration,
    rendering: row.rendering,
    note: row.note,
  };
}

type RevisionRow = {
  id: number;
  lang: Language;
  text: string;
  translator: string | null;
  note: string | null;
  created_at: number;
};

function toRevision(row: RevisionRow) {
  return {
    id: row.id,
    text: row.text,
    translator: row.translator,
    note: row.note,
    createdAt: row.created_at,
  };
}

/** Rows arrive ordered by work, so each work's segments are contiguous and in order. */
function groupByWork(rows: CommentaryRow[]) {
  const works: Array<{ workId: string; segments: ReturnType<typeof toSegment>[] }> = [];
  for (const row of rows) {
    let group = works.at(-1);
    if (group?.workId !== row.work_id) {
      group = { workId: row.work_id, segments: [] };
      works.push(group);
    }
    group.segments.push(toSegment(row));
  }
  return works;
}

function toSegment(row: CommentaryRow) {
  return {
    id: row.id,
    hikmahId: row.hikmah_id,
    workId: row.work_id,
    position: row.position,
    kind: row.kind,
    anchors: row.anchors === null ? null : (JSON.parse(row.anchors) as unknown),
    body: JSON.parse(row.body) as unknown,
    bodyText: row.body_text,
    termSlugs: JSON.parse(row.term_slugs) as string[],
    quranReferenceIds: JSON.parse(row.quran_reference_ids) as string[],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function anchorsJson(input: CommentaryInput): string | null {
  return input.anchors === null ? null : JSON.stringify(input.anchors);
}

/** Ten lowercase letters and digits: short enough for a readable #note- link. */
function shortId(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => alphabet[b % 36]).join("");
}

export function quranReferenceId(q: QuranVerseAttrs): string {
  return q.ayahEnd === q.ayahStart
    ? `${q.surah}:${q.ayahStart}`
    : `${q.surah}:${q.ayahStart}-${q.ayahEnd}`;
}

/** Link rows for the glossary terms and Qur'an passages the body cites. */
function linkStatements(db: D1Database, id: string, body: CommentaryDoc): D1PreparedStatement[] {
  const terms = termSlugs(body).map((slug) =>
    db
      .prepare("INSERT INTO commentary_terms (commentary_id, term_slug) VALUES (?, ?)")
      .bind(id, slug),
  );
  const passages = new Map(quranVerses(body).map((q) => [quranReferenceId(q), q]));
  const verses = [...passages].flatMap(([ref, q]) => [
    db
      .prepare(
        `INSERT INTO quran_references (id, surah, ayah_start, ayah_end, arabic, translation)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET arabic = excluded.arabic,
           translation = coalesce(excluded.translation, quran_references.translation)`,
      )
      .bind(ref, q.surah, q.ayahStart, q.ayahEnd, q.verses.join(" "), q.translation),
    db
      .prepare(
        "INSERT INTO commentary_quran_references (commentary_id, quran_reference_id) VALUES (?, ?)",
      )
      .bind(id, ref),
  ]);
  return [...terms, ...verses];
}

/**
 * Run a batch that inserts link rows. D1 enforces foreign keys and rolls the
 * whole batch back when a link names a missing term; that is reported
 * as false rather than thrown.
 */
async function batchWithLinks(db: D1Database, statements: D1PreparedStatement[]): Promise<boolean> {
  try {
    await db.batch(statements);
    return true;
  } catch (err) {
    if (err instanceof Error && err.message.includes("FOREIGN KEY constraint failed")) return false;
    throw err;
  }
}

/** Writes accept only JSON bodies, which a cross-site HTML form cannot send. */
async function parseJson<T extends z.ZodType>(c: Context<Env>, schema: T) {
  const isJson = c.req.header("Content-Type")?.startsWith("application/json") ?? false;
  const body: unknown = isJson ? await c.req.json().catch(() => undefined) : undefined;
  return schema.safeParse(body);
}

function invalid(c: Context<Env>, error: string, zodError: z.ZodError) {
  return c.json({ error, issues: zodError.issues }, 400);
}
