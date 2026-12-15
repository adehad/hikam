import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { adminCredentialSql } from "../scripts/admin-credential-sql.ts";
import { resolve } from "node:path";
import { readCommentaryFiles } from "../../src/lib/commentary/files.ts";
import { CommentaryFileSchema } from "../../src/schema/commentary.ts";
import { commentariesSql, glossarySql, reviewQuestionsSql } from "../scripts/seed-sql.ts";
import { localD1, migrate, runSql } from "../test/d1.ts";
import { reviewQuestions } from "../test/review-questions.fixture.ts";
import { createApp, type Bindings } from "./app.ts";
import { MAX_FAILED_LOGINS, LOGIN_WINDOW_SECONDS } from "./rate-limit.ts";
import { SESSION_TTL_SECONDS } from "./session.ts";

const PASSWORD = "correct horse battery staple";
const ORIGIN = "http://localhost";

let d1: Awaited<ReturnType<typeof localD1>>;
let env: Bindings;
let clock = 1_800_000_000;
let ids = 0;
const app = createApp({ now: () => clock, newId: () => `id-${++ids}` });

beforeAll(async () => {
  d1 = await localD1();
  env = { DB: d1.db };
  await migrate(env.DB);
  await runSql(env.DB, [await adminCredentialSql(PASSWORD, clock)]);
});

afterAll(async () => {
  await d1.dispose();
});

function request(path: string, init: RequestInit & { json?: unknown; cookie?: string } = {}) {
  const headers = new Headers(init.headers);
  if (init.json !== undefined) headers.set("Content-Type", "application/json");
  if (init.cookie !== undefined) headers.set("Cookie", init.cookie);
  const { json, cookie: _cookie, ...rest } = init;
  return app.request(
    `/api${path}`,
    { ...rest, headers, ...(json === undefined ? {} : { body: JSON.stringify(json) }) },
    env,
  );
}

async function login(client: string, password = PASSWORD) {
  return request("/auth/login", {
    method: "POST",
    json: { password },
    headers: { "CF-Connecting-IP": client },
  });
}

async function sessionCookie(client: string): Promise<string> {
  const res = await login(client);
  expect(res.status).toBe(200);
  const setCookie = res.headers.get("Set-Cookie") ?? "";
  return setCookie.split(";")[0] ?? "";
}

const anchor = {
  lang: "ar",
  quote: { exact: "نُقْصانُ الرَّجاءِ", prefix: "عَلَى العَمَلِ ", suffix: " عِنْدَ" },
  position: { start: 39, end: 56 },
};
const doc = { type: "doc", content: [{ type: "paragraph" }] };
/** A note of the site's ḥawāshī, the margin notes. */
const hawashi = { workId: "hawashi", kind: "note" };

describe("auth", () => {
  test("a wrong password is refused without a cookie", async () => {
    const res = await login("10.0.0.1", "not the password");
    expect(res.status).toBe(401);
    expect(res.headers.get("Set-Cookie")).toBeNull();
  });

  test("the right password sets a host-only, HttpOnly, Secure, SameSite=Strict cookie", async () => {
    const res = await login("10.0.0.2");
    expect(res.status).toBe(200);
    const cookie = res.headers.get("Set-Cookie") ?? "";
    expect(cookie).toStartWith("__Host-hikam_session=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).toContain("Path=/");
  });

  test("the session endpoint reflects the cookie", async () => {
    const cookie = await sessionCookie("10.0.0.3");
    const res = await request("/auth/session", { cookie });
    expect(await res.json()).toEqual({ authenticated: true });
    const anonymous = await request("/auth/session");
    expect(await anonymous.json()).toEqual({ authenticated: false });
  });

  test("logging out ends the session", async () => {
    const cookie = await sessionCookie("10.0.0.4");
    await request("/auth/logout", { method: "POST", cookie });
    const res = await request("/auth/session", { cookie });
    expect(await res.json()).toEqual({ authenticated: false });
  });

  test("a session expires after its lifetime", async () => {
    const cookie = await sessionCookie("10.0.0.5");
    const started = clock;
    clock += SESSION_TTL_SECONDS + 1;
    try {
      const res = await request("/glossary/tajrid", {
        method: "PUT",
        cookie,
        json: { term: "tajrīd", arabic: "تَجْريد", definition: doc },
      });
      expect(res.status).toBe(401);
    } finally {
      clock = started;
    }
  });

  test("repeated failures lock the client out until the window passes", async () => {
    const client = "10.0.0.6";
    const failures = await Promise.all(
      Array.from({ length: MAX_FAILED_LOGINS }, () => login(client, "guess")),
    );
    expect(failures.map((res) => res.status)).toEqual(Array(MAX_FAILED_LOGINS).fill(401));
    expect((await login(client)).status).toBe(429);
    expect((await login("10.0.0.7")).status).toBe(200);

    const started = clock;
    clock += LOGIN_WINDOW_SECONDS + 1;
    try {
      expect((await login(client)).status).toBe(200);
    } finally {
      clock = started;
    }
  });
});

describe("write routes", () => {
  test("refuse requests without a session", async () => {
    const res = await request("/commentaries", {
      method: "POST",
      json: { ...hawashi, hikmahId: "hikmah-001", anchors: [anchor], body: doc },
    });
    expect(res.status).toBe(401);
  });

  test("refuse cross-origin requests even with a session", async () => {
    const cookie = await sessionCookie("10.0.1.1");
    const res = await request("/glossary/tajrid", {
      method: "PUT",
      cookie,
      headers: { Origin: "https://evil.example" },
      json: { term: "tajrīd", arabic: null, definition: doc },
    });
    expect(res.status).toBe(403);
  });

  test("refuse non-JSON bodies", async () => {
    const cookie = await sessionCookie("10.0.1.2");
    const res = await request("/glossary/tajrid", {
      method: "PUT",
      cookie,
      headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: ORIGIN },
      body: "term=x",
    });
    expect(res.status).toBe(400);
  });
});

const GHAFIR_60 = {
  surah: 40,
  ayahStart: 60,
  ayahEnd: 60,
  verses: ["وَقَالَ رَبُّكُمُ ٱدۡعُونِيٓ أَسۡتَجِبۡ لَكُمۡۚ"],
  translation: "Your Lord has said: Call upon Me, I will respond to you.",
};

function termText(text: string, slug: string) {
  return { type: "text", text, marks: [{ type: "term", attrs: { slug } }] };
}

function bodyWith(...blocks: unknown[]) {
  return { type: "doc", content: blocks };
}

async function putTerm(cookie: string, slug: string, transliteration: string, rendering = "x") {
  const res = await request(`/glossary/${slug}`, {
    method: "PUT",
    cookie,
    json: { arabic: "عربي", transliteration, rendering },
  });
  expect(res.status).toBe(200);
}

async function glossary() {
  const res = await request("/glossary");
  return ((await res.json()) as { terms: Array<Record<string, unknown>> }).terms;
}

type Listed = { works: Array<{ workId: string; segments: Array<Record<string, unknown>> }> };

async function listWorks(hikmahId: string): Promise<Listed["works"]> {
  const res = await request(`/hikam/${hikmahId}/commentaries`);
  return ((await res.json()) as Listed).works;
}

/** Every segment on the aphorism, work by work. */
async function listCommentaries(hikmahId: string) {
  return (await listWorks(hikmahId)).flatMap((w) => w.segments);
}

/** Posts the segments to the aphorism in the order given, and returns their ids. */
async function postSegments(cookie: string, hikmahId: string, ...segments: object[]) {
  const responses = await Promise.all(
    segments.map((json, position) =>
      request("/commentaries", {
        method: "POST",
        cookie,
        json: { hikmahId, body: doc, position, ...json },
      }),
    ),
  );
  return Promise.all(responses.map(async (res) => ((await res.json()) as { id: string }).id));
}

function reorder(hikmahId: string, workId: string, order: unknown, cookie?: string) {
  return request(`/hikam/${hikmahId}/commentaries/${workId}/order`, {
    method: "PUT",
    json: { ids: order },
    ...(cookie === undefined ? {} : { cookie }),
  });
}

describe("commentaries and the glossary", () => {
  test("term and verse links are derived from the body and read publicly", async () => {
    const cookie = await sessionCookie("10.0.2.1");
    await putTerm(cookie, "raja", "rajāʾ", "hope");

    const body = bodyWith(
      { type: "paragraph", content: [{ type: "text", text: "On " }, termText("hope", "raja")] },
      { type: "quranVerse", attrs: GHAFIR_60 },
    );
    const created = await request("/commentaries", {
      method: "POST",
      cookie,
      json: { ...hawashi, hikmahId: "hikmah-001", anchors: [anchor], body },
    });
    expect(created.status).toBe(201);
    const { id } = (await created.json()) as { id: string };
    expect(id).toMatch(/^id-\d+$/);

    const [listed] = await listCommentaries("hikmah-001");
    expect(listed).toMatchObject({
      id,
      workId: "hawashi",
      kind: "note",
      position: 0,
      anchors: [anchor],
      body,
      bodyText: `On hope\n${GHAFIR_60.verses[0]}\n${GHAFIR_60.translation}`,
      termSlugs: ["raja"],
      quranReferenceIds: ["40:60"],
    });

    expect((await glossary()).find((t) => t.slug === "raja")).toEqual({
      slug: "raja",
      arabic: "عربي",
      transliteration: "rajāʾ",
      rendering: "hope",
      note: null,
      backlinks: [{ commentaryId: id, hikmahId: "hikmah-001", workId: "hawashi" }],
    });

    const removed = await request(`/commentaries/${id}`, { method: "DELETE", cookie });
    expect(removed.status).toBe(204);
    expect(await listCommentaries("hikmah-001")).toEqual([]);
  });

  test("editing a commentary replaces its term links", async () => {
    const cookie = await sessionCookie("10.0.2.6");
    await putTerm(cookie, "khawf", "khawf");
    await putTerm(cookie, "tawakkul", "tawakkul");
    const first = bodyWith({ type: "paragraph", content: [termText("fear", "khawf")] });
    const created = await request("/commentaries", {
      method: "POST",
      cookie,
      json: { ...hawashi, hikmahId: "hikmah-004", anchors: [anchor], body: first },
    });
    const { id } = (await created.json()) as { id: string };
    const second = bodyWith({ type: "paragraph", content: [termText("trust", "tawakkul")] });
    const updated = await request(`/commentaries/${id}`, {
      method: "PUT",
      cookie,
      json: { ...hawashi, hikmahId: "hikmah-004", anchors: [anchor], body: second },
    });
    expect(updated.status).toBe(200);
    const [listed] = await listCommentaries("hikmah-004");
    expect(listed).toMatchObject({ termSlugs: ["tawakkul"], bodyText: "trust" });
  });

  test("a quotation in a work's prose is kept, and its terms linked", async () => {
    const cookie = await sessionCookie("10.0.2.8");
    await putTerm(cookie, "rida", "riḍā");
    const body = bodyWith(
      { type: "paragraph", content: [{ type: "text", text: "قال الشيخ" }] },
      {
        type: "blockquote",
        content: [{ type: "paragraph", content: [termText("contentment", "rida")] }],
      },
    );
    const created = await request("/commentaries", {
      method: "POST",
      cookie,
      json: { workId: "sharnubi", kind: "prose", hikmahId: "hikmah-005", body },
    });
    expect(created.status).toBe(201);
    const [listed] = await listCommentaries("hikmah-005");
    expect(listed).toMatchObject({ body, bodyText: "قال الشيخ\ncontentment", termSlugs: ["rida"] });
  });

  test("deleting a glossary term unlinks it from commentaries", async () => {
    const cookie = await sessionCookie("10.0.2.5");
    await putTerm(cookie, "sabr", "ṣabr");
    await request("/commentaries", {
      method: "POST",
      cookie,
      json: {
        ...hawashi,
        hikmahId: "hikmah-003",
        anchors: [anchor],
        body: bodyWith({ type: "paragraph", content: [termText("patience", "sabr")] }),
      },
    });
    expect((await request("/glossary/sabr", { method: "DELETE", cookie })).status).toBe(204);
    const listed = await listCommentaries("hikmah-003");
    expect(listed.map((c) => c.termSlugs)).toEqual([[]]);
  });

  test("an anchor pair must be one Arabic and one English anchor", async () => {
    const cookie = await sessionCookie("10.0.2.2");
    const res = await request("/commentaries", {
      method: "POST",
      cookie,
      json: { ...hawashi, hikmahId: "hikmah-001", anchors: [anchor, anchor], body: doc },
    });
    expect(res.status).toBe(400);
  });

  test("a link to an unknown glossary term is rejected and nothing is saved", async () => {
    const cookie = await sessionCookie("10.0.2.3");
    const res = await request("/commentaries", {
      method: "POST",
      cookie,
      json: {
        ...hawashi,
        hikmahId: "hikmah-002",
        anchors: [anchor],
        body: bodyWith({ type: "paragraph", content: [termText("x", "no-such-term")] }),
      },
    });
    expect(res.status).toBe(400);
    expect(await listCommentaries("hikmah-002")).toEqual([]);
  });

  test("bodies with unknown nodes or a verse carrying U+06DD are rejected", async () => {
    const cookie = await sessionCookie("10.0.2.4");
    const bodies = [
      bodyWith({ type: "rawHtml", html: "<script>alert(1)</script>" }),
      bodyWith({ type: "quranVerse", attrs: { ...GHAFIR_60, verses: ["لَكُمۡ ۝٦٠"] } }),
    ];
    const responses = await Promise.all(
      bodies.map((body) =>
        request("/commentaries", {
          method: "POST",
          cookie,
          json: { ...hawashi, hikmahId: "hikmah-005", anchors: [anchor], body },
        }),
      ),
    );
    expect(responses.map((res) => res.status)).toEqual([400, 400]);
  });
});

describe("commentary works and segments", () => {
  const prose = { workId: "ajiba", kind: "prose" };

  test("are grouped by work and listed in position order, a new one going last", async () => {
    const cookie = await sessionCookie("10.0.2.7");
    const post = (json: Record<string, unknown>) =>
      request("/commentaries", {
        method: "POST",
        cookie,
        json: { hikmahId: "hikmah-020", body: doc, ...json },
      });
    const segment = async (json: Record<string, unknown>) =>
      ((await (await post(json)).json()) as { id: string }).id;
    const first = await segment({ ...prose });
    const third = await segment({ ...prose, position: 5 });
    const second = await segment({ ...prose, kind: "note", anchors: [anchor], position: 3 });
    const note = await segment({ ...hawashi, anchors: [anchor] });
    const fourth = await segment({ ...prose });

    const works = await listWorks("hikmah-020");
    expect(works.map((w) => w.workId)).toEqual(["ajiba", "hawashi"]);
    expect(works[0]?.segments.map((s) => [s.id, s.position, s.kind, s.anchors])).toEqual([
      [first, 0, "prose", null],
      [second, 3, "note", [anchor]],
      [third, 5, "prose", null],
      [fourth, 6, "prose", null],
    ]);
    expect(works[1]?.segments.map((s) => [s.id, s.position])).toEqual([[note, 0]]);
  });

  test("a Qur'an quotation's citation is checked with the rest of the body", async () => {
    const cookie = await sessionCookie("10.0.2.12");
    const quoting = (attrs: object) =>
      request("/commentaries", {
        method: "POST",
        cookie,
        json: {
          ...prose,
          hikmahId: "hikmah-027",
          body: bodyWith({
            type: "paragraph",
            content: [{ type: "text", text: "﴿ادعوني﴾", marks: [{ type: "quran", attrs }] }],
          }),
        },
      });
    expect((await quoting({ surah: 40, ayahStart: 60, ayahEnd: 60 })).status).toBe(201);
    expect((await quoting({ surah: 40, ayahStart: 60, ayahEnd: 59 })).status).toBe(400);
    expect((await quoting({ surah: 115, ayahStart: 1, ayahEnd: 1 })).status).toBe(400);
  });

  test("an edit that leaves out the position keeps it", async () => {
    const cookie = await sessionCookie("10.0.2.8");
    const created = await request("/commentaries", {
      method: "POST",
      cookie,
      json: { ...prose, hikmahId: "hikmah-021", body: doc, position: 4 },
    });
    const { id } = (await created.json()) as { id: string };
    const edited = await request(`/commentaries/${id}`, {
      method: "PUT",
      cookie,
      json: { ...prose, kind: "note", hikmahId: "hikmah-021", body: doc, anchors: [anchor] },
    });
    expect(edited.status).toBe(200);
    const [listed] = await listCommentaries("hikmah-021");
    expect(listed).toMatchObject({ id, kind: "note", position: 4, anchors: [anchor] });
  });

  test("a work's segments are reordered, and its other aphorisms and works keep their order", async () => {
    const cookie = await sessionCookie("10.0.2.10");
    const note = { ...prose, kind: "note", anchors: [anchor] };
    const [a, b, c] = await postSegments(cookie, "hikmah-023", prose, note, prose);
    const [margin] = await postSegments(cookie, "hikmah-023", { ...hawashi, anchors: [anchor] });
    const [elsewhere] = await postSegments(cookie, "hikmah-024", { ...prose, position: 7 });

    const res = await reorder("hikmah-023", "ajiba", [c, a, b], cookie);
    expect(res.status).toBe(204);
    const works = await listWorks("hikmah-023");
    expect(works.map((w) => w.segments.map((s) => [s.id, s.position]))).toEqual([
      [
        [c, 0],
        [a, 1],
        [b, 2],
      ],
      [[margin, 0]],
    ]);
    const [other] = await listCommentaries("hikmah-024");
    expect(other).toMatchObject({ id: elsewhere, position: 7 });
  });

  test("an order that is not exactly the work's segments on the aphorism changes nothing", async () => {
    const cookie = await sessionCookie("10.0.2.11");
    const [a, b] = await postSegments(cookie, "hikmah-025", prose, prose);
    const [margin] = await postSegments(cookie, "hikmah-025", { ...hawashi, anchors: [anchor] });
    const [elsewhere] = await postSegments(cookie, "hikmah-026", prose);
    const cases: Array<[unknown, number]> = [
      [[b], 409],
      [[b, a, margin], 409],
      [[b, elsewhere], 409],
      [[b, "no-such-id"], 409],
      [[b, a, a], 400],
      [[], 400],
      ["ab", 400],
    ];
    const statuses = await Promise.all(
      cases.map(async ([order]) => (await reorder("hikmah-025", "ajiba", order, cookie)).status),
    );
    expect(statuses).toEqual(cases.map(([, status]) => status));
    expect((await reorder("hikmah-025", "no-such-work", [a, b], cookie)).status).toBe(404);
    expect((await reorder("hikmah-xyz", "ajiba", [a, b], cookie)).status).toBe(404);
    expect((await reorder("hikmah-025", "ajiba", [b, a])).status).toBe(401);
    const [listed] = await listWorks("hikmah-025");
    expect(listed?.segments.map((s) => [s.id, s.position])).toEqual([
      [a, 0],
      [b, 1],
    ]);
  });

  test.each([
    ["a note without anchors", { ...hawashi }],
    ["prose with anchors", { ...prose, anchors: [anchor] }],
    ["prose in the ḥawāshī", { ...hawashi, kind: "prose" }],
    ["a work not in data/commentary-works.ts", { ...prose, workId: "no-such-work" }],
    ["no work", { kind: "prose" }],
    ["an unknown kind", { ...prose, kind: "gloss" }],
  ])("%s is rejected", async (_, json) => {
    const cookie = await sessionCookie("10.0.2.9");
    const res = await request("/commentaries", {
      method: "POST",
      cookie,
      json: { hikmahId: "hikmah-022", body: doc, ...json },
    });
    expect(res.status).toBe(400);
  });
});

describe("base text revisions", () => {
  test("the newest revision per language is public and history is kept", async () => {
    const cookie = await sessionCookie("10.0.3.1");
    const empty = await request("/hikam/hikmah-010/text");
    expect(await empty.json()).toEqual({ ar: null, en: null, translatorNote: null });

    const save = (text: string, note: string | null = null) =>
      request("/hikam/hikmah-010/text/en", {
        method: "POST",
        cookie,
        json: { text, translator: "Dr Yusuf Chaudhary", note },
      });
    expect((await save("Actions are standing forms.")).status).toBe(201);
    clock += 60;
    expect((await save("  Deeds are standing forms.\n", "deeds, not actions")).status).toBe(201);

    const latest = (await (await request("/hikam/hikmah-010/text")).json()) as {
      ar: unknown;
      en: Record<string, unknown>;
    };
    expect(latest.ar).toBeNull();
    expect(latest.en).toMatchObject({
      text: "Deeds are standing forms.",
      translator: "Dr Yusuf Chaudhary",
      note: "deeds, not actions",
      createdAt: clock,
    });

    const history = await request("/hikam/hikmah-010/text/en/history", { cookie });
    const { revisions } = (await history.json()) as { revisions: Array<{ text: string }> };
    expect(revisions.map((r) => r.text)).toEqual([
      "Deeds are standing forms.",
      "Actions are standing forms.",
    ]);
  });

  test("saving unchanged text adds no revision", async () => {
    const cookie = await sessionCookie("10.0.3.2");
    const save = () =>
      request("/hikam/hikmah-011/text/en", {
        method: "POST",
        cookie,
        json: { text: "Bury your existence.", translator: null },
      });
    expect((await save()).status).toBe(201);
    const again = await save();
    expect(again.status).toBe(200);
    expect(await again.json()).toMatchObject({ changed: false });
  });

  test("line breaks inside the English are kept, and adding one is a change", async () => {
    const cookie = await sessionCookie("10.0.3.4");
    const save = (text: string) =>
      request("/hikam/hikmah-014/text/en", {
        method: "POST",
        cookie,
        json: { text, translator: "Dr Yusuf Chaudhary" },
      });
    expect((await save("Bury your existence in the earth of obscurity.")).status).toBe(201);
    const broken = await save("Bury your existence\nin the earth of obscurity.\n");
    expect(broken.status).toBe(201);
    const { en } = (await (await request("/hikam/hikmah-014/text")).json()) as {
      en: { text: string };
    };
    expect(en.text).toBe("Bury your existence\nin the earth of obscurity.");
  });

  test("Arabic is stored NFC with no translator", async () => {
    const cookie = await sessionCookie("10.0.3.3");
    const decomposed = "سَوَابِقُ".normalize("NFD");
    const res = await request("/hikam/hikmah-012/text/ar", {
      method: "POST",
      cookie,
      json: { text: decomposed, translator: "ignored" },
    });
    expect(res.status).toBe(201);
    const { ar } = (await (await request("/hikam/hikmah-012/text")).json()) as {
      ar: { text: string; translator: string | null };
    };
    expect(ar.text).toBe(decomposed.normalize("NFC"));
    expect(ar.translator).toBeNull();
  });

  test("writing and reading history need a session; blank text and bad languages are refused", async () => {
    const anonymous = await request("/hikam/hikmah-013/text/en", {
      method: "POST",
      json: { text: "x" },
    });
    expect(anonymous.status).toBe(401);
    expect((await request("/hikam/hikmah-013/text/en/history")).status).toBe(401);

    const cookie = await sessionCookie("10.0.3.4");
    const blank = await request("/hikam/hikmah-013/text/en", {
      method: "POST",
      cookie,
      json: { text: "   " },
    });
    expect(blank.status).toBe(400);
    const marked = await request("/hikam/hikmah-013/text/ar", {
      method: "POST",
      cookie,
      json: { text: "اللّٰه" },
    });
    expect(marked.status).toBe(400);
    const french = await request("/hikam/hikmah-013/text/fr", {
      method: "POST",
      cookie,
      json: { text: "x" },
    });
    expect(french.status).toBe(404);
  });
});

function putNote(hikmahId: string, note: string | null, cookie?: string) {
  return request(`/hikam/${hikmahId}/translator-note`, {
    method: "PUT",
    ...(cookie === undefined ? {} : { cookie }),
    json: { note },
  });
}

async function latestNote(hikmahId: string) {
  const res = await request(`/hikam/${hikmahId}/text`);
  return ((await res.json()) as { translatorNote: unknown }).translatorNote;
}

describe("translator's notes", () => {
  test("the newest note is public, and a blank note removes it", async () => {
    const cookie = await sessionCookie("10.0.4.1");
    expect(await latestNote("hikmah-020")).toBeNull();

    expect((await putNote("hikmah-020", "  nuqṣān is a lessening.\n", cookie)).status).toBe(201);
    expect(await latestNote("hikmah-020")).toEqual({
      note: "nuqṣān is a lessening.",
      createdAt: clock,
    });

    clock += 60;
    expect((await putNote("hikmah-020", "   ", cookie)).status).toBe(201);
    expect(await latestNote("hikmah-020")).toEqual({ note: null, createdAt: clock });
  });

  test("saving the same note adds no revision", async () => {
    const cookie = await sessionCookie("10.0.4.2");
    expect((await putNote("hikmah-021", "Same.", cookie)).status).toBe(201);
    const again = await putNote("hikmah-021", "Same.", cookie);
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual({ note: "Same.", changed: false });
  });

  test("writing needs a session and a known aphorism id", async () => {
    expect((await putNote("hikmah-022", "x")).status).toBe(401);
    const cookie = await sessionCookie("10.0.4.3");
    expect((await putNote("hikmah-22", "x", cookie)).status).toBe(404);
    const wrongType = await request("/hikam/hikmah-022/translator-note", {
      method: "PUT",
      cookie,
      json: { note: 5 },
    });
    expect(wrongType.status).toBe(400);
  });
});

function seedTerm(slug: string, rendering: string) {
  return { slug, arabic: "صبر", transliteration: slug, rendering };
}

function paragraphs(...texts: string[]) {
  return bodyWith(
    ...texts.map((text) => ({ type: "paragraph", content: [{ type: "text", text }] })),
  );
}

function proseSegment(id: string, position: number, text: string) {
  return { id, kind: "prose", position, anchors: null, body: paragraphs(text) };
}

async function segmentTexts(hikmahId: string) {
  return (await listCommentaries(hikmahId)).map((s) => [s.id, s.position, s.bodyText]);
}

async function workIds(hikmahId: string) {
  return (await listWorks(hikmahId)).map((w) => w.workId);
}

async function backlinks(slug: string) {
  return (await glossary()).find((t) => t.slug === slug)?.["backlinks"];
}

function commentaryFile(aphorisms: Record<string, unknown[]>) {
  return CommentaryFileSchema.parse({ workId: "sharnubi", aphorisms });
}

describe("seeding from the repository", () => {
  test("review questions are private to the master, who can resolve and reopen them", async () => {
    await runSql(env.DB, reviewQuestionsSql(reviewQuestions, clock));
    expect((await request("/hikam/hikmah-006/review-questions")).status).toBe(401);

    const cookie = await sessionCookie("10.0.4.1");
    const list = async () => {
      const res = await request("/hikam/hikmah-006/review-questions", { cookie });
      return ((await res.json()) as { questions: Array<Record<string, unknown>> }).questions;
    };
    const questions = await list();
    expect(questions.map((q) => q.id)).toEqual(["fixture-6-ijaba", "fixture-6-ilhah"]);
    expect(questions[0]).toEqual({
      id: "fixture-6-ijaba",
      topic: "rendering",
      question: "Should ijāba be 'a response' or 'an answer'?",
      options: ["a response", "an answer"],
      resolvedAt: null,
      resolution: null,
    });

    const decide = (resolved: boolean, resolution: string | null) =>
      request("/review-questions/fixture-6-ijaba", {
        method: "PUT",
        cookie,
        json: { resolved, resolution },
      });
    expect((await decide(true, "Keep 'a response'.")).status).toBe(200);
    expect((await list())[0]).toMatchObject({
      resolvedAt: clock,
      resolution: "Keep 'a response'.",
    });

    await runSql(env.DB, reviewQuestionsSql(reviewQuestions, clock + 10));
    expect((await list())[0]).toMatchObject({ resolution: "Keep 'a response'." });

    expect((await decide(false, null)).status).toBe(200);
    expect((await list())[0]).toMatchObject({ resolvedAt: null, resolution: null });

    const missing = await request("/review-questions/nope", {
      method: "PUT",
      cookie,
      json: { resolved: true, resolution: null },
    });
    expect(missing.status).toBe(404);
  });

  test("a reseed updates repository terms but keeps terms edited on the site", async () => {
    const cookie = await sessionCookie("10.0.4.2");
    await runSql(
      env.DB,
      glossarySql([seedTerm("seeded", "first"), seedTerm("edited", "first")], clock),
    );
    await putTerm(cookie, "edited", "edited", "changed on the site");
    await runSql(
      env.DB,
      glossarySql([seedTerm("seeded", "second"), seedTerm("edited", "second")], clock),
    );
    const terms = await glossary();
    expect(terms.find((t) => t.slug === "seeded")).toMatchObject({ rendering: "second" });
    expect(terms.find((t) => t.slug === "edited")).toMatchObject({
      rendering: "changed on the site",
    });
  });

  test("a reseed adds a work's segments only on aphorisms where the site has none of its", async () => {
    const seeded = commentaryFile({
      "250": [proseSegment("s-250-0", 0, "first"), proseSegment("s-250-1", 1, "second")],
      "251": [proseSegment("s-251-0", 0, "only")],
    });
    await runSql(env.DB, commentariesSql([seeded], clock));
    expect(await segmentTexts("hikmah-250")).toEqual([
      ["s-250-0", 0, "first"],
      ["s-250-1", 1, "second"],
    ]);
    expect(await segmentTexts("hikmah-251")).toEqual([["s-251-0", 0, "only"]]);

    const cookie = await sessionCookie("10.0.4.3");
    const edited = await request("/commentaries/s-250-0", {
      method: "PUT",
      cookie,
      json: { hikmahId: "hikmah-250", workId: "sharnubi", kind: "prose", body: paragraphs("mine") },
    });
    expect(edited.status).toBe(200);

    const changed = commentaryFile({
      "250": [proseSegment("s-250-0", 0, "first, revised"), proseSegment("s-250-9", 1, "new")],
      "251": [proseSegment("s-251-0", 0, "only")],
      "252": [proseSegment("s-252-0", 0, "added")],
    });
    await runSql(env.DB, commentariesSql([changed], clock + 10));
    expect(await segmentTexts("hikmah-250")).toEqual([
      ["s-250-0", 0, "mine"],
      ["s-250-1", 1, "second"],
    ]);
    expect(await segmentTexts("hikmah-251")).toEqual([["s-251-0", 0, "only"]]);
    expect(await segmentTexts("hikmah-252")).toEqual([["s-252-0", 0, "added"]]);
  });

  test("a seeded segment links its glossary terms until the site changes its body", async () => {
    const cookie = await sessionCookie("10.0.4.4");
    await putTerm(cookie, "sabr", "ṣabr", "patience");
    const body = bodyWith({ type: "paragraph", content: [termText("patience", "sabr")] });
    const file = commentaryFile({
      "253": [{ id: "t-253-0", kind: "prose", position: 0, anchors: null, body }],
    });

    await runSql(env.DB, commentariesSql([file], clock));
    expect(await backlinks("sabr")).toEqual([
      { commentaryId: "t-253-0", hikmahId: "hikmah-253", workId: "sharnubi" },
    ]);

    await request("/commentaries/t-253-0", {
      method: "PUT",
      cookie,
      json: { hikmahId: "hikmah-253", workId: "sharnubi", kind: "prose", body: paragraphs("x") },
    });
    await runSql(env.DB, commentariesSql([file], clock + 10));
    expect(await backlinks("sabr")).toEqual([]);
  });

  test("the repository data seeds cleanly", async () => {
    const { glossaryTerms } = await import("../../data/glossary.ts");
    const repoQuestions = (await import("../../data/review-questions.ts")).reviewQuestions;
    const files = readCommentaryFiles(resolve(import.meta.dir, "../.."));
    await runSql(env.DB, [
      ...glossarySql(glossaryTerms, clock),
      ...reviewQuestionsSql(repoQuestions, clock),
      ...commentariesSql(files, clock),
    ]);
    expect((await glossary()).length).toBeGreaterThanOrEqual(glossaryTerms.length);
    const arabic = ["ajiba-ar", "ibn-abbad", "sharnubi", "sharqawi", "sindi", "zarruq"];
    expect(await workIds("hikmah-074")).toEqual(["ajiba", ...arabic]);
    expect(await workIds("hikmah-075")).toEqual(arabic);
    expect(await workIds("hikmah-264")).toEqual(arabic);
    expect(await workIds("hikmah-061")).not.toContain("sindi");
  }, 60_000);
});
