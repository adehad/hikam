import { Mark, Node, mergeAttributes } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { QuranVerseAttrsSchema, type QuranVerseAttrs } from "../../schema/commentary-doc.ts";
import { renderQuranVerse } from "../../lib/quran/verse.ts";
import { safeHref } from "../../lib/commentary/render.ts";

/** An Arabic run inside English commentary, so it shapes and orders right to left. */
export const ArabicMark = Mark.create({
  name: "arabic",
  parseHTML: () => [{ tag: 'span[lang="ar"]' }],
  renderHTML: ({ HTMLAttributes }) => [
    "span",
    mergeAttributes(HTMLAttributes, { lang: "ar", dir: "rtl" }),
    0,
  ],
});

/** A glossary link; saving the commentary records it so the glossary lists the backlink. */
export const TermMark = Mark.create({
  name: "term",
  inclusive: false,
  addAttributes: () => ({
    slug: {
      default: null,
      parseHTML: (element) => element.getAttribute("data-term"),
      renderHTML: (attrs) => ({ "data-term": attrs["slug"] as string }),
    },
  }),
  parseHTML: () => [{ tag: "a[data-term]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "a",
    mergeAttributes(HTMLAttributes, {
      class: "term",
      href: `/glossary#${String(HTMLAttributes["data-term"] ?? "")}`,
    }),
    0,
  ],
});

/** A Qur'an passage, shown exactly as the reader renders it. */
export const QuranVerseNode = Node.create({
  name: "quranVerse",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes: () => ({
    surah: { default: 1, rendered: false },
    ayahStart: { default: 1, rendered: false },
    ayahEnd: { default: 1, rendered: false },
    verses: { default: [], rendered: false },
    translation: { default: null, rendered: false },
  }),
  parseHTML: () => [
    {
      tag: "div[data-quran-verse]",
      getAttrs: (element) => {
        const parsed = QuranVerseAttrsSchema.safeParse(
          JSON.parse(element.getAttribute("data-quran-verse") ?? "null"),
        );
        return parsed.success ? parsed.data : false;
      },
    },
  ],
  renderHTML: ({ node }) => ["div", { "data-quran-verse": JSON.stringify(node.attrs) }],
  addNodeView:
    () =>
    ({ node }) => {
      const dom = document.createElement("div");
      dom.className = "quran-node";
      dom.contentEditable = "false";
      dom.innerHTML = renderQuranVerse(node.attrs as QuranVerseAttrs);
      return { dom };
    },
});

export const commentaryExtensions = [
  StarterKit.configure({
    heading: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      isAllowedUri: (url) => safeHref(url) !== null,
    },
  }),
  ArabicMark,
  TermMark,
  QuranVerseNode,
];
