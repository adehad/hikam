import { z } from "zod";

/**
 * The commentary editor's document, as Tiptap's getJSON() emits it, limited to
 * the nodes and marks the editor offers. Tiptap adds attributes of its own
 * (a link's target and rel, a list's type), so attrs are loose and the
 * renderer reads only the ones named here.
 */

export const SlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const VERSE_END_SIGN = "۝";
const ARABIC_INDIC_DIGITS = /[٠-٩]/;

/** Verses of one surah, cited by a Qur'an quotation inside a sentence. */
export const QuranRefSchema = z
  .object({
    surah: z.int().min(1).max(114),
    ayahStart: z.int().min(1),
    ayahEnd: z.int().min(1),
  })
  .refine((q) => q.ayahEnd >= q.ayahStart, { message: "ayahEnd is before ayahStart" });
export type QuranRef = z.infer<typeof QuranRefSchema>;

const MarkSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bold") }),
  z.object({ type: z.literal("italic") }),
  z.object({ type: z.literal("arabic") }),
  z.object({ type: z.literal("english") }),
  z.object({ type: z.literal("link"), attrs: z.looseObject({ href: z.string().max(2048) }) }),
  z.object({ type: z.literal("term"), attrs: z.object({ slug: SlugSchema }) }),
  z.object({ type: z.literal("quran"), attrs: QuranRefSchema }),
]);
export type DocMark = z.infer<typeof MarkSchema>;

const TextSchema = z.object({
  type: z.literal("text"),
  text: z.string().min(1),
  marks: z.array(MarkSchema).optional(),
});
const HardBreakSchema = z.object({ type: z.literal("hardBreak") });
const InlineSchema = z.discriminatedUnion("type", [TextSchema, HardBreakSchema]);
export type DocInline = z.infer<typeof InlineSchema>;

/**
 * One passage of consecutive verses. `verses[i]` is the text of verse
 * `ayahStart + i` without its number: the number is rendered from the data,
 * and in the Qur'an font its digits draw the verse-end ornament themselves.
 */
export const QuranVerseAttrsSchema = z
  .object({
    surah: z.int().min(1).max(114),
    ayahStart: z.int().min(1),
    ayahEnd: z.int().min(1),
    verses: z.array(
      z
        .string()
        .min(1)
        .refine((s) => !s.includes(VERSE_END_SIGN), "store the verse number as data, not U+06DD")
        .refine((s) => !ARABIC_INDIC_DIGITS.test(s), "verse text must not carry its number"),
    ),
    translation: z.string().min(1).nullable(),
  })
  .refine((q) => q.ayahEnd >= q.ayahStart, { message: "ayahEnd is before ayahStart" })
  .refine((q) => q.verses.length === q.ayahEnd - q.ayahStart + 1, {
    message: "one text per verse in the range",
  });
export type QuranVerseAttrs = z.infer<typeof QuranVerseAttrsSchema>;

const ParagraphSchema = z.object({
  type: z.literal("paragraph"),
  content: z.array(InlineSchema).optional(),
});
const QuranVerseSchema = z.object({ type: z.literal("quranVerse"), attrs: QuranVerseAttrsSchema });

export type DocBlock =
  | z.infer<typeof ParagraphSchema>
  | z.infer<typeof QuranVerseSchema>
  | { type: "blockquote"; content: DocBlock[] }
  | { type: "bulletList" | "orderedList"; content: DocListItem[] }
  | DocListItem;
export type DocListItem = { type: "listItem"; content: DocBlock[] };

const ListItemSchema: z.ZodType<DocListItem> = z.lazy(() =>
  z.object({ type: z.literal("listItem"), content: z.array(BlockSchema).min(1) }),
);

const BlockSchema: z.ZodType<DocBlock> = z.lazy(() =>
  z.union([
    ParagraphSchema,
    QuranVerseSchema,
    z.object({ type: z.literal("blockquote"), content: z.array(BlockSchema).min(1) }),
    z.object({
      type: z.enum(["bulletList", "orderedList"]),
      content: z.array(ListItemSchema).min(1),
    }),
  ]),
);

export const CommentaryDocSchema = z.object({
  type: z.literal("doc"),
  content: z.array(BlockSchema).max(500),
});
export type CommentaryDoc = z.infer<typeof CommentaryDocSchema>;

/** Every node in document order, for collecting marks and verses. */
export function* walkDoc(doc: CommentaryDoc): Generator<DocBlock | DocInline> {
  function* walk(nodes: ReadonlyArray<DocBlock | DocInline>): Generator<DocBlock | DocInline> {
    for (const node of nodes) {
      yield node;
      if ("content" in node && node.content) yield* walk(node.content);
    }
  }
  yield* walk(doc.content);
}

/** Glossary slugs the document links to, in first-use order. */
export function termSlugs(doc: CommentaryDoc): string[] {
  const slugs = new Set<string>();
  for (const node of walkDoc(doc)) {
    if (node.type !== "text") continue;
    for (const mark of node.marks ?? []) if (mark.type === "term") slugs.add(mark.attrs.slug);
  }
  return [...slugs];
}

export function quranVerses(doc: CommentaryDoc): QuranVerseAttrs[] {
  const verses: QuranVerseAttrs[] = [];
  for (const node of walkDoc(doc)) if (node.type === "quranVerse") verses.push(node.attrs);
  return verses;
}

/** The key of a passage in quran_references, such as "40:60" or "92:5-10". */
export function quranReferenceId(q: QuranRef): string {
  return q.ayahEnd === q.ayahStart
    ? `${q.surah}:${q.ayahStart}`
    : `${q.surah}:${q.ayahStart}-${q.ayahEnd}`;
}

function inlineText(nodes: DocInline[] | undefined): string {
  return (nodes ?? []).map((n) => (n.type === "text" ? n.text : "\n")).join("");
}

/** Plain text of the document, one line per block, for listings and search. */
export function docText(doc: CommentaryDoc): string {
  const lines: string[] = [];
  const block = (node: DocBlock) => {
    switch (node.type) {
      case "paragraph":
        lines.push(inlineText(node.content));
        break;
      case "quranVerse":
        lines.push(node.attrs.verses.join(" "));
        if (node.attrs.translation) lines.push(node.attrs.translation);
        break;
      default:
        node.content.forEach(block);
    }
  };
  doc.content.forEach(block);
  return lines
    .map((l) => l.trim())
    .filter((l) => l !== "")
    .join("\n");
}
