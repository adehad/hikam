import { Extension, Mark, Node, mergeAttributes } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { StarterKit } from "@tiptap/starter-kit";
import {
  QuranVerseAttrsSchema,
  type QuranRef,
  type QuranVerseAttrs,
} from "../../schema/commentary-doc.ts";
import { renderQuranVerse, verseCitation } from "../../lib/quran/verse.ts";
import { AUTO_DIR_NODES, safeHref } from "../../lib/commentary/render.ts";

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

/** An English run inside Arabic commentary, so it orders left to right. */
export const EnglishMark = Mark.create({
  name: "english",
  parseHTML: () => [{ tag: 'span[lang="en"]' }],
  renderHTML: ({ HTMLAttributes }) => [
    "span",
    mergeAttributes(HTMLAttributes, { lang: "en", dir: "ltr" }),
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

/** A Qur'an quotation inside a sentence, linked to the verses it cites. */
export const QuranMark = Mark.create({
  name: "quran",
  inclusive: false,
  addAttributes: () => ({
    surah: quranRefAttribute("surah", "data-surah"),
    ayahStart: quranRefAttribute("ayahStart", "data-ayah-start"),
    ayahEnd: quranRefAttribute("ayahEnd", "data-ayah-end"),
  }),
  parseHTML: () => [{ tag: "a[data-surah]" }],
  renderHTML: ({ mark, HTMLAttributes }) => {
    const cite = verseCitation(mark.attrs as QuranRef);
    return [
      "a",
      mergeAttributes(HTMLAttributes, { class: "quran-quote", href: cite.href, title: cite.label }),
      0,
    ];
  },
});

function quranRefAttribute(attr: keyof QuranRef, htmlName: string) {
  return {
    default: 1,
    parseHTML: (element: HTMLElement) => Number(element.getAttribute(htmlName)),
    renderHTML: (attrs: Record<string, unknown>) => ({ [htmlName]: String(attrs[attr]) }),
  };
}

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

/** Gives blocks `dir="auto"` while typing, by the rule renderDoc applies to the saved text. */
export const AutoDirection = Extension.create({
  name: "autoDirection",
  addProseMirrorPlugins: () => [
    new Plugin({
      props: {
        decorations: ({ doc }) => DecorationSet.create(doc, autoDirDecorations(doc)),
      },
    }),
  ],
});

function autoDirDecorations(doc: PMNode): Decoration[] {
  const decorations: Decoration[] = [];
  doc.descendants((node, pos) => {
    if (!AUTO_DIR_NODES.has(node.type.name)) return true;
    if (node.textContent.trim() !== "") {
      decorations.push(Decoration.node(pos, pos + node.nodeSize, { dir: "auto" }));
    }
    return false;
  });
  return decorations;
}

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
  EnglishMark,
  TermMark,
  QuranMark,
  QuranVerseNode,
  AutoDirection,
];
