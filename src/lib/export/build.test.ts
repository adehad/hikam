import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { glossaryTerms } from "../../../data/glossary.ts";
import { arabicSource, hikam } from "../../../data/hikam.ts";
import { format } from "../../../scripts/export-d1.ts";
import type { HikmahInput } from "../../schema/hikmah.ts";
import { hikmahId, readCommentaryFiles } from "../commentary/files.ts";
import { buildExport, type D1Rows } from "./build.ts";

const root = resolve(import.meta.dir, "../../..");
const repo = { arabicSource, hikam, glossaryTerms };
const none: D1Rows = {
  revisions: [],
  glossary: [],
  commentaries: [],
  resolutions: [],
  notes: [],
};

/** A note of the site's ḥawāshī at the given position. */
const hawashi = (position: number) => ({ work_id: "hawashi", position, kind: "note" });
const anchors = JSON.stringify([
  {
    lang: "en",
    quote: { exact: "rest", prefix: "Give yourself ", suffix: " from" },
    position: { start: 14, end: 18 },
  },
]);
const body = JSON.stringify({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: "On rest." }] }],
});

const rows: D1Rows = {
  revisions: [
    { hikmah_id: "hikmah-004", lang: "en", text: "Give yourself\nrespite.", translator: null },
    { hikmah_id: "hikmah-002", lang: "ar", text: "إرادَتُكَ التَّجْريدَ.", translator: null },
  ],
  glossary: [
    { slug: "zzz-new", arabic: "جديد", transliteration: "jadīd", rendering: "new", note: null },
    { slug: "aaa-new", arabic: "قديم", transliteration: "qadīm", rendering: "old", note: "n" },
  ],
  commentaries: [
    {
      id: "b",
      ...hawashi(1),
      hikmah_id: "hikmah-004",
      anchors,
      body,
      created_at: 20,
    },
    {
      id: "a",
      ...hawashi(0),
      hikmah_id: "hikmah-004",
      anchors,
      body,
      created_at: 10,
    },
    {
      id: "c",
      ...hawashi(0),
      hikmah_id: "hikmah-001",
      anchors,
      body,
      created_at: 50,
    },
    {
      id: "d",
      work_id: "ajiba",
      position: 0,
      kind: "prose",
      hikmah_id: "hikmah-001",
      anchors: null,
      body,
      created_at: 60,
    },
  ],
  resolutions: [
    { id: "4-ghayruka", resolution: "Keep lower case.", resolved_at: 5 },
    { id: "3-sawabiq", resolution: null, resolved_at: 6 },
  ],
  notes: [
    { hikmah_id: "hikmah-004", note: "rest: a respite, not idleness." },
    { hikmah_id: "hikmah-001", note: null },
  ],
};

function reversed(r: D1Rows): D1Rows {
  return {
    revisions: r.revisions.toReversed(),
    glossary: r.glossary.toReversed(),
    commentaries: r.commentaries.toReversed(),
    resolutions: r.resolutions.toReversed(),
    notes: r.notes.toReversed(),
  };
}

describe("export from D1", () => {
  test("with no site edits the repository modules come back byte for byte", () => {
    const files = buildExport(none, repo);
    for (const path of ["data/hikam.ts", "data/glossary.ts"]) {
      expect(format(path, files[path] ?? "")).toBe(readFileSync(resolve(root, path), "utf8"));
    }
  });

  test("output does not depend on row order", () => {
    expect(buildExport(reversed(rows), repo)).toEqual(buildExport(rows, repo));
  });

  test("writes a file per work, by aphorism then position, and resolutions by id", () => {
    const files = buildExport(rows, repo);
    const segments = (path: string) => {
      const file = JSON.parse(files[path] ?? "{}") as {
        aphorisms: Record<string, Array<{ id: string; position: number }>>;
      };
      return Object.entries(file.aphorisms).map(([n, s]) => [n, s.map((x) => x.id)]);
    };
    expect(segments("data/commentaries/hawashi.json")).toEqual([
      ["1", ["c"]],
      ["4", ["a", "b"]],
    ]);
    expect(segments("data/commentaries/ajiba.json")).toEqual([["1", ["d"]]]);
    expect(files["data/commentaries/sharnubi.json"]).toBeUndefined();
    expect(files["data/review-resolutions.ts"]).toMatch(/3-sawabiq[\s\S]*4-ghayruka/);
  });

  test("the repository's commentary files come back byte for byte from the D1 they seed", () => {
    const seeded = readCommentaryFiles(root).flatMap((file) =>
      Object.entries(file.aphorisms).flatMap(([n, segments]) =>
        segments.map((s) => ({
          id: s.id,
          hikmah_id: hikmahId(n),
          work_id: file.workId,
          position: s.position,
          kind: s.kind,
          anchors: s.anchors === null ? null : JSON.stringify(s.anchors),
          body: JSON.stringify(s.body),
          created_at: 1,
        })),
      ),
    );
    const files = buildExport({ ...none, commentaries: seeded }, repo);
    for (const path of ["data/commentaries/sharnubi.json", "data/commentaries/ajiba.json"]) {
      expect(format(path, files[path] ?? "")).toBe(readFileSync(resolve(root, path), "utf8"));
    }
  });

  test("a work's segments on an aphorism are numbered from zero in their order", () => {
    const gapped = [rows.commentaries[0]!, { ...rows.commentaries[1]!, position: 7 }];
    const file = JSON.parse(
      buildExport({ ...none, commentaries: gapped }, repo)["data/commentaries/hawashi.json"] ?? "",
    ) as { aphorisms: Record<string, Array<{ id: string; position: number }>> };
    expect(file.aphorisms["4"]?.map((s) => [s.id, s.position])).toEqual([
      ["b", 0],
      ["a", 1],
    ]);
  });

  test("applies the newest revisions", () => {
    const files = buildExport(rows, repo);
    const hikamTs = files["data/hikam.ts"] ?? "";
    expect(hikamTs).toContain('"text": "Give yourself\\nrespite."');
    expect(hikamTs).toContain('"arabic": "إرادَتُكَ التَّجْريدَ."');
    const four = hikam.find((h) => h.id === "hikmah-004");
    expect(hikamTs).toContain(`"translator": "${four?.english?.translator}"`);
  });

  test("a site revision can supply the first English of an aphorism", () => {
    const first = hikam[0] as HikmahInput;
    const bare = [{ ...first, english: null }];
    const files = buildExport(
      {
        ...none,
        revisions: [
          { hikmah_id: first.id, lang: "en", text: "New.", translator: "Dr Yusuf Chaudhary" },
        ],
      },
      { ...repo, hikam: bare },
    );
    expect(files["data/hikam.ts"]).toContain(
      '"translator": "Dr Yusuf Chaudhary",\n      "terms": []',
    );
  });

  test("site notes replace or remove the repository's, in the schema's key order", () => {
    const files = buildExport(rows, repo);
    const hikamTs = files["data/hikam.ts"] ?? "";
    expect(hikamTs).toMatch(
      /"translator": "[^"]+",\n\s*"notes": "rest: a respite, not idleness\.",\n\s*"terms"/,
    );
    const first = hikam.find((h) => h.id === "hikmah-001");
    expect(first?.english?.notes).toBeDefined();
    expect(hikamTs).not.toContain(`"notes": ${JSON.stringify(first?.english?.notes)}`);
  });

  test("a note on an aphorism with no English is refused", () => {
    const first = hikam[0] as HikmahInput;
    const bare = [{ ...first, english: null }];
    expect(() =>
      buildExport(
        { ...none, notes: [{ hikmah_id: first.id, note: "x" }] },
        { ...repo, hikam: bare },
      ),
    ).toThrow(/needs an English translation/);
  });

  test("site glossary terms join the repository's in slug order", () => {
    const files = buildExport(rows, repo);
    const slugs = [...(files["data/glossary.ts"] ?? "").matchAll(/"slug": "([^"]+)"/g)].map(
      (m) => m[1] ?? "",
    );
    expect(slugs[0]).toBe("aaa-new");
    expect(slugs.at(-1)).toBe("zzz-new");
    expect(slugs).toEqual(slugs.toSorted());
  });

  test("invalid data is refused before anything is written", () => {
    const marked = {
      ...none,
      revisions: [{ hikmah_id: "hikmah-001", lang: "ar", text: "اللّٰه", translator: null }],
    };
    expect(() => buildExport(marked, repo)).toThrow();
    const badBody = {
      ...none,
      commentaries: [
        { ...rows.commentaries[0]!, body: '{"type":"doc","content":[{"type":"script"}]}' },
      ],
    };
    expect(() => buildExport(badBody, repo)).toThrow();
  });
});
