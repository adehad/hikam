import { describe, expect, test } from "bun:test";
import {
  CommentaryDocSchema,
  docText,
  quranVerses,
  termSlugs,
} from "../../schema/commentary-doc.ts";
import { renderQuranVerse, verseCitation } from "../quran/verse.ts";
import { renderDoc, safeHref } from "./render.ts";

const GHAFIR_60 = {
  surah: 40,
  ayahStart: 60,
  ayahEnd: 60,
  verses: ["وَقَالَ رَبُّكُمُ ٱدۡعُونِيٓ أَسۡتَجِبۡ لَكُمۡۚ"],
  translation: "Your Lord has said: Call upon Me, I will respond to you.",
};

function parse(doc: unknown) {
  return CommentaryDocSchema.parse(doc);
}

function link(href: string) {
  return renderDoc(
    parse({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "go", marks: [{ type: "link", attrs: { href } }] }],
        },
      ],
    }),
  );
}

function quranQuote(attrs: object) {
  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "قال تعالى: " },
          { type: "text", text: "﴿ادعوني أستجب لكم﴾", marks: [{ type: "quran", attrs }] },
        ],
      },
    ],
  };
}

describe("renderDoc sanitises", () => {
  test("text is escaped, never parsed as markup", () => {
    const html = renderDoc(
      parse({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: '<img src=x onerror="alert(1)">' }],
          },
        ],
      }),
    );
    expect(html).toBe('<p dir="auto">&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</p>');
  });

  test("scriptable link targets are dropped and the text kept", () => {
    expect(link("javascript:alert(1)")).toBe('<p dir="auto">go</p>');
    expect(link(" JaVaScRiPt:alert(1)")).toBe('<p dir="auto">go</p>');
    expect(link("data:text/html,<script>")).toBe('<p dir="auto">go</p>');
    expect(link("//evil.example")).toBe('<p dir="auto">go</p>');
    expect(link('https://example.com/"><script>')).toBe(
      '<p dir="auto"><a href="https://example.com/%22%3E%3Cscript%3E" rel="noopener noreferrer">go</a></p>',
    );
    expect(link("/hikam/6#note-abc")).toBe('<p dir="auto"><a href="/hikam/6#note-abc">go</a></p>');
  });

  test("unknown nodes, marks and malformed term slugs are rejected by the schema", () => {
    const bad = [
      { type: "doc", content: [{ type: "html", content: "<script>" }] },
      {
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "style" }] }] },
        ],
      },
      {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", text: "x", marks: [{ type: "term", attrs: { slug: '"><b>' } }] },
            ],
          },
        ],
      },
    ];
    for (const doc of bad) expect(CommentaryDocSchema.safeParse(doc).success).toBe(false);
  });

  test("marks nest in order and terms link to the glossary", () => {
    const html = renderDoc(
      parse({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", text: "The " },
              {
                type: "text",
                text: "ijāba",
                marks: [{ type: "italic" }, { type: "term", attrs: { slug: "ijaba" } }],
              },
              { type: "hardBreak" },
              { type: "text", text: "الإجابة", marks: [{ type: "arabic" }, { type: "bold" }] },
            ],
          },
        ],
      }),
    );
    expect(html).toBe(
      '<p dir="auto">The <em><a class="term" href="/glossary#ijaba">ijāba</a></em><br>' +
        '<span lang="ar" dir="rtl"><strong>الإجابة</strong></span></p>',
    );
  });

  test("a Qur'an quotation in a sentence links to its verses, named in its title", () => {
    expect(renderDoc(parse(quranQuote({ surah: 40, ayahStart: 60, ayahEnd: 60 })))).toBe(
      '<p dir="auto">قال تعالى: <a class="quran-quote" href="https://quran.com/40/60" ' +
        `title="${verseCitation({ surah: 40, ayahStart: 60, ayahEnd: 60 }).label}" ` +
        'rel="noopener noreferrer">﴿ادعوني أستجب لكم﴾</a></p>',
    );
    for (const attrs of [
      { surah: 115, ayahStart: 1, ayahEnd: 1 },
      { surah: 40, ayahStart: 60, ayahEnd: 59 },
      { surah: 40, ayahStart: 0, ayahEnd: 1 },
    ]) {
      expect(CommentaryDocSchema.safeParse(quranQuote(attrs)).success).toBe(false);
    }
  });
});

function p(text?: string) {
  return {
    type: "paragraph",
    ...(text === undefined ? {} : { content: [{ type: "text", text }] }),
  };
}

describe("block direction", () => {
  test("each paragraph with text takes its direction from itself; an empty one inherits", () => {
    const html = renderDoc(parse({ type: "doc", content: [p("Patience"), p("الصبر"), p()] }));
    expect(html).toBe('<p dir="auto">Patience</p><p dir="auto">الصبر</p><p></p>');
  });

  test("a quote or list item is directed as a whole, its paragraphs inherit", () => {
    const html = renderDoc(
      parse({
        type: "doc",
        content: [
          { type: "blockquote", content: [p("قال الشيخ"), p("and then")] },
          { type: "blockquote", content: [p()] },
          {
            type: "orderedList",
            content: [
              { type: "listItem", content: [p("one")] },
              { type: "listItem", content: [p(" ")] },
            ],
          },
        ],
      }),
    );
    expect(html).toBe(
      '<blockquote dir="auto"><p>قال الشيخ</p><p>and then</p></blockquote>' +
        "<blockquote><p></p></blockquote>" +
        '<ol><li dir="auto"><p>one</p></li><li><p> </p></li></ol>',
    );
  });
});

describe("block language", () => {
  test("a block in the other language than the text around it carries its own", () => {
    const doc = parse({ type: "doc", content: [p("Patience"), p("الصبر"), p("12")] });
    expect(renderDoc(doc, "ar")).toBe(
      '<p dir="auto" lang="en">Patience</p><p dir="auto">الصبر</p><p dir="auto">12</p>',
    );
    expect(renderDoc(doc, "en")).toBe(
      '<p dir="auto">Patience</p><p dir="auto" lang="ar">الصبر</p><p dir="auto">12</p>',
    );
    expect(renderDoc(doc)).toBe(
      '<p dir="auto">Patience</p><p dir="auto">الصبر</p><p dir="auto">12</p>',
    );
  });

  test("runs marked with a language are skipped, as dir=auto skips them", () => {
    const html = renderDoc(
      parse({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", text: "ṣabr", marks: [{ type: "english" }] },
              { type: "text", text: " هو الصبر" },
            ],
          },
          { type: "blockquote", content: [p("قال"), p("said")] },
        ],
      }),
      "en",
    );
    expect(html).toBe(
      '<p dir="auto" lang="ar"><span lang="en" dir="ltr">ṣabr</span> هو الصبر</p>' +
        '<blockquote dir="auto" lang="ar"><p>قال</p><p>said</p></blockquote>',
    );
  });
});

describe("safeHref", () => {
  test("keeps mailto and https, refuses other schemes", () => {
    expect(safeHref("mailto:a@b.example")).toBe("mailto:a@b.example");
    expect(safeHref("https://quran.com/40/60")).toBe("https://quran.com/40/60");
    expect(safeHref("vbscript:x")).toBeNull();
    expect(safeHref("not a url")).toBeNull();
  });
});

describe("Qur'an verse node", () => {
  test("ends each verse with Arabic-Indic digits and never U+06DD", () => {
    const html = renderQuranVerse(GHAFIR_60);
    expect(html).not.toContain("۝");
    expect(html).toContain('<span class="ayah-end" aria-label="verse 60">٦٠</span>');
    expect(html).toContain('lang="ar" dir="rtl">﴿');
  });

  test("keeps the last word, number and closing bracket together", () => {
    const html = renderQuranVerse(GHAFIR_60);
    expect(html).toContain(
      '<span class="nw">لَكُمۡۚ <span class="ayah-end" aria-label="verse 60">٦٠</span>﴾</span>',
    );
  });

  test("numbers every verse of a range and closes only after the last", () => {
    const html = renderQuranVerse({
      surah: 94,
      ayahStart: 5,
      ayahEnd: 6,
      verses: ["فَإِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرًا", "إِنَّ مَعَ ٱلۡعُسۡرِ يُسۡرٗا"],
      translation: null,
    });
    expect(html.match(/class="ayah-end"/g)).toHaveLength(2);
    expect(html).toContain("٥</span></span>");
    expect(html).toContain("٦</span>﴾</span>");
    expect(html.match(/﴾/g)).toHaveLength(1);
    expect(html).not.toContain("ayah-tr");
  });

  test("cites the surah by name with a quran.com link", () => {
    const html = renderQuranVerse(GHAFIR_60);
    expect(html).toContain('href="https://quran.com/40/60"');
    expect(html).toContain("Ghāfir 40:60");
  });

  test("marks the citation with a hizb rosette and an outbound arrow, both hidden from readers", () => {
    const cite =
      /<a class="ayah-cite"[^>]*>(.*)<\/a>/su.exec(renderQuranVerse(GHAFIR_60))?.[1] ?? "";
    expect(cite).toMatch(/^<svg class="hizb"[^>]*aria-hidden="true"/u);
    expect(cite).toMatch(/Ghāfir 40:60<svg class="ext"[^>]*aria-hidden="true"[^>]*>.*<\/svg>$/su);
  });

  test("marks the caption English, so a verse in an Arabic note keeps it left to right", () => {
    expect(renderQuranVerse(GHAFIR_60)).toContain('<figcaption lang="en" dir="ltr">');
  });

  test("the schema refuses verse text carrying U+06DD or its own number", () => {
    const withSign = { ...GHAFIR_60, verses: ["لَكُمۡ ۝٦٠"] };
    const withDigits = { ...GHAFIR_60, verses: ["لَكُمۡ ٦٠"] };
    const wrongCount = { ...GHAFIR_60, ayahEnd: 61 };
    for (const attrs of [withSign, withDigits, wrongCount]) {
      const doc = { type: "doc", content: [{ type: "quranVerse", attrs }] };
      expect(CommentaryDocSchema.safeParse(doc).success).toBe(false);
    }
  });
});

describe("document helpers", () => {
  const doc = parse({
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "On " },
          { type: "text", text: "hope", marks: [{ type: "term", attrs: { slug: "raja" } }] },
          { type: "text", text: " and " },
          { type: "text", text: "hope", marks: [{ type: "term", attrs: { slug: "raja" } }] },
        ],
      },
      { type: "quranVerse", attrs: GHAFIR_60 },
      {
        type: "bulletList",
        content: [
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [
                  {
                    type: "text",
                    text: "fear",
                    marks: [{ type: "term", attrs: { slug: "khawf" } }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });

  test("termSlugs collects each linked term once, in order", () => {
    expect(termSlugs(doc)).toEqual(["raja", "khawf"]);
  });

  test("quranVerses finds verse nodes", () => {
    expect(quranVerses(doc).map((q) => q.surah)).toEqual([40]);
  });

  test("docText flattens blocks to lines", () => {
    expect(docText(doc)).toBe(
      ["On hope and hope", GHAFIR_60.verses[0], GHAFIR_60.translation, "fear"].join("\n"),
    );
  });
});
