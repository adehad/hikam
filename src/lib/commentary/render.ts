import type { CommentaryDoc, DocBlock, DocInline, DocMark } from "../../schema/commentary-doc.ts";
import { escapeHtml, renderQuranVerse } from "../quran/verse.ts";

/**
 * Commentary HTML is built only from the whitelisted nodes and marks of
 * CommentaryDocSchema, with every text and attribute escaped, so stored
 * documents cannot inject markup. Callers must pass a parsed document.
 */
export function renderDoc(doc: CommentaryDoc): string {
  return doc.content.map(renderBlock).join("");
}

function renderBlock(node: DocBlock): string {
  switch (node.type) {
    case "paragraph":
      return `<p>${(node.content ?? []).map(renderInline).join("")}</p>`;
    case "quranVerse":
      return renderQuranVerse(node.attrs);
    case "blockquote":
      return `<blockquote>${node.content.map(renderBlock).join("")}</blockquote>`;
    case "bulletList":
      return `<ul>${node.content.map(renderBlock).join("")}</ul>`;
    case "orderedList":
      return `<ol>${node.content.map(renderBlock).join("")}</ol>`;
    case "listItem":
      return `<li>${node.content.map(renderBlock).join("")}</li>`;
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
    case "term":
      return `<a class="term" href="/glossary#${escapeHtml(mark.attrs.slug)}">${html}</a>`;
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
