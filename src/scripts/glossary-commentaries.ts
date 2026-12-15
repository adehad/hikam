import { GlossaryResponseSchema, api, type GlossaryEntry } from "../lib/api-client.ts";
import { HAWASHI } from "../lib/commentary/works.ts";

/**
 * The glossary page is built from the repository; commentaries live in D1.
 * This adds each term's commentary backlinks, and lists terms created on the
 * site that the repository does not have yet.
 */
export async function addCommentaryBacklinks(): Promise<void> {
  const list = document.querySelector<HTMLElement>(".glossary dl");
  if (!list) return;
  let terms: GlossaryEntry[];
  try {
    ({ terms } = await api("/glossary", GlossaryResponseSchema));
  } catch {
    return;
  }
  for (const term of terms) {
    let entry = document.getElementById(term.slug);
    if (!entry) {
      entry = siteTerm(term);
      list.append(entry);
    }
    if (term.backlinks.length > 0) entry.append(backlinks(term.backlinks));
  }
}

function siteTerm(term: GlossaryEntry): HTMLElement {
  const entry = document.createElement("div");
  entry.className = "term";
  entry.id = term.slug;
  const dt = document.createElement("dt");
  const translit = document.createElement("span");
  translit.className = "translit";
  translit.textContent = term.transliteration;
  const arabic = document.createElement("span");
  arabic.lang = "ar";
  arabic.dir = "rtl";
  arabic.textContent = term.arabic;
  dt.append(translit, " ", arabic);
  const rendering = document.createElement("dd");
  rendering.className = "rendering";
  rendering.textContent = term.rendering;
  entry.append(dt, rendering);
  if (term.note) {
    const note = document.createElement("dd");
    note.className = "note";
    note.textContent = term.note;
    entry.append(note);
  }
  return entry;
}

function backlinks(links: GlossaryEntry["backlinks"]): HTMLElement {
  const dd = document.createElement("dd");
  dd.className = "usage commentaries";
  dd.append("Commentaries on aphorisms ");
  links.forEach((link, i) => {
    const number = Number(link.hikmahId.replace("hikmah-", ""));
    const a = document.createElement("a");
    const fragment = link.workId === HAWASHI ? "note" : "segment";
    a.href = `/hikam/${number}#${fragment}-${link.commentaryId}`;
    a.textContent = String(number);
    if (i > 0) dd.append(", ");
    dd.append(a);
  });
  return dd;
}
