import { afterAll, beforeAll, expect, test } from "bun:test";
import { localD1, migrationSql, runSql } from "../test/d1.ts";
import { createApp } from "./app.ts";

let d1: Awaited<ReturnType<typeof localD1>>;

beforeAll(async () => {
  d1 = await localD1();
});

afterAll(async () => {
  await d1.dispose();
});

test("0002 keeps existing commentaries and their links, as notes of the ḥawāshī", async () => {
  const { db } = d1;
  await runSql(db, migrationSql("0001_initial.sql"));
  const anchors = JSON.stringify([
    {
      lang: "ar",
      quote: { exact: "الرَّجاءِ", prefix: "", suffix: "" },
      position: { start: 0, end: 9 },
    },
  ]);
  const doc = JSON.stringify({ type: "doc", content: [{ type: "paragraph" }] });
  await db.batch([
    db.prepare(
      "INSERT INTO glossary_terms (slug, arabic, transliteration, rendering, created_at, updated_at) VALUES ('raja', 'رجاء', 'rajāʾ', 'hope', 1, 1)",
    ),
    db.prepare("INSERT INTO quran_references VALUES ('39:53', 39, 53, 53, 'لا تقنطوا', NULL)"),
    ...["b", "a"].map((id, i) =>
      db
        .prepare("INSERT INTO commentaries VALUES (?, 'hikmah-001', ?, ?, ?, ?, ?)")
        .bind(id, anchors, doc, `note ${id}`, 20 - i * 10, 20 - i * 10),
    ),
    db.prepare("INSERT INTO commentary_terms VALUES ('a', 'raja')"),
    db.prepare("INSERT INTO commentary_quran_references VALUES ('b', '39:53')"),
  ]);

  await runSql(db, migrationSql("0002_commentary_works.sql"));

  const res = await createApp().request("/api/hikam/hikmah-001/commentaries", {}, { DB: db });
  expect(await res.json()).toMatchObject({
    works: [
      {
        workId: "hawashi",
        segments: [
          { id: "a", kind: "note", position: 0, termSlugs: ["raja"], quranReferenceIds: [] },
          { id: "b", kind: "note", position: 1, termSlugs: [], quranReferenceIds: ["39:53"] },
        ],
      },
    ],
  });
  const { results } = await db.prepare("PRAGMA foreign_key_check").all();
  expect(results).toEqual([]);
});
