import type { Language } from "../../schema/anchor.ts";
import type { CommentaryDoc, DocBlock, DocInline, DocMark } from "../../schema/commentary-doc.ts";
import { escapeHtml, renderQuranVerse, verseCitation } from "../quran/verse.ts";

/**
 * Commentary HTML is built only from the whitelisted nodes and marks of
 * CommentaryDocSchema, with every text and attribute escaped, so stored
 * documents cannot inject markup. Callers must pass a parsed document.
 * Given the language of the text around it, a block written in the other
 * language is marked with its own, so a screen reader reads it in that voice.
 */
export function renderDoc(doc: CommentaryDoc, lang?: Language): string {
  return doc.content.map((node) => renderBlock(node, { inAuto: false, lang })).join("");
}

/**
 * Blocks that take their direction from their own first strong character, so
 * an English paragraph in an Arabic work runs left to right. Only the
 * outermost one gets `dir="auto"`: a browser's auto direction skips
 * descendants with a `dir` of their own, so a quote whose paragraphs had one
 * would find no text. An empty block gets none, since an empty `dir="auto"`
 * resolves to ltr rather than to the work's direction.
 */
export const AUTO_DIR_NODES: ReadonlySet<string> = new Set(["paragraph", "blockquote", "listItem"]);

type Context = { inAuto: boolean; lang: Language | undefined };

function renderBlock(node: DocBlock, context: Context): string {
  const auto = !context.inAuto && AUTO_DIR_NODES.has(node.type) && hasText(node);
  const own = auto ? blockLanguage(node) : null;
  const attrs =
    (auto ? ' dir="auto"' : "") +
    (own !== null && context.lang !== undefined && own !== context.lang ? ` lang="${own}"` : "");
  const children = (blocks: DocBlock[]) =>
    blocks
      .map((child) => renderBlock(child, { ...context, inAuto: context.inAuto || auto }))
      .join("");
  switch (node.type) {
    case "paragraph":
      return `<p${attrs}>${(node.content ?? []).map(renderInline).join("")}</p>`;
    case "quranVerse":
      return renderQuranVerse(node.attrs);
    case "blockquote":
      return `<blockquote${attrs}>${children(node.content)}</blockquote>`;
    case "bulletList":
      return `<ul>${children(node.content)}</ul>`;
    case "orderedList":
      return `<ol>${children(node.content)}</ol>`;
    case "listItem":
      return `<li${attrs}>${children(node.content)}</li>`;
  }
}

function hasText(node: DocBlock): boolean {
  switch (node.type) {
    case "paragraph":
      return (node.content ?? []).some((n) => n.type === "text" && n.text.trim() !== "");
    case "quranVerse":
      return false;
    default:
      return node.content.some(hasText);
  }
}

const LETTER = /\p{L}/u;
const ARABIC_SCRIPT = /\p{Script=Arabic}/u;

/**
 * The language of a block's first letter, found as `dir="auto"` finds its
 * direction: skipping runs marked Arabic or English, which carry a `dir` of
 * their own. Arabic script is Arabic, any other letter English.
 */
export function blockLanguage(node: DocBlock): Language | null {
  switch (node.type) {
    case "paragraph":
      for (const inline of node.content ?? []) {
        if (inline.type !== "text") continue;
        if (inline.marks?.some((m) => m.type === "arabic" || m.type === "english")) continue;
        const letter = LETTER.exec(inline.text)?.[0];
        if (letter !== undefined) return ARABIC_SCRIPT.test(letter) ? "ar" : "en";
      }
      return null;
    case "quranVerse":
      return null;
    default:
      for (const child of node.content) {
        const lang = blockLanguage(child);
        if (lang !== null) return lang;
      }
      return null;
  }
}

function renderInline(node: DocInline): string {
  if (node.type === "hardBreak") return "<br>";
  return (node.marks ?? []).reduceRight(wrap, escapeHtml(node.text));
}

function wrap(html: string, mark: DocMark): string {
  switch (mark.type) {
    case "bold":
      return `<strong>${html}</strong>`;
    case "italic":
      return `<em>${html}</em>`;
    case "arabic":
      return `<span lang="ar" dir="rtl">${html}</span>`;
    case "english":
      return `<span lang="en" dir="ltr">${html}</span>`;
    case "term":
      return `<a class="term" href="/glossary#${escapeHtml(mark.attrs.slug)}">${html}</a>`;
    case "quran": {
      const cite = verseCitation(mark.attrs);
      return `<a class="quran-quote" href="${escapeHtml(cite.href)}" title="${escapeHtml(cite.label)}" rel="noopener noreferrer">${html}</a>`;
    }
    case "link": {
      const href = safeHref(mark.attrs.href);
      if (href === null) return html;
      const external = /^https?:/i.test(href) ? ' rel="noopener noreferrer"' : "";
      return `<a href="${escapeHtml(href)}"${external}>${html}</a>`;
    }
  }
}

/** Absolute http(s) and mailto links, and site-relative paths; nothing scriptable. */
export function safeHref(href: string): string | null {
  const trimmed = href.trim();
  if (/^\/(?!\/)/.test(trimmed) || trimmed.startsWith("#")) return trimmed;
  try {
    const url = new URL(trimmed);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
