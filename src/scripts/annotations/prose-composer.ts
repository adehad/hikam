import { Editor, type JSONContent } from "@tiptap/core";
import { z } from "zod";
import { ApiError, api } from "../../lib/api-client.ts";
import { workById } from "../../lib/commentary/works.ts";
import { CommentaryDocSchema } from "../../schema/commentary-doc.ts";
import type { CommentarySegment } from "../../schema/commentary.ts";
import { SAVE_KEYS, SavedSchema, buildToolbar, withoutTrailingEmpty } from "./composer.ts";
import { commentaryExtensions } from "./extensions.ts";
import { iconButton, toolbar as toolbarElement } from "./icons.ts";
import { el, type AphorismPage } from "./page.ts";

export type ProseOptions = { workId: string; segment?: CommentarySegment };

let current: Editor | null = null;

/**
 * The editor for a prose segment of a commentary work, in place in the
 * commentary panel: over the segment it edits, or after the work's last.
 */
export function openProseComposer(page: AphorismPage, { workId, segment }: ProseOptions): void {
  current?.destroy();
  page.renderWorks();
  const body = document.querySelector(`[data-work="${CSS.escape(workId)}"] [data-work-body]`);
  if (!body) return;
  let host = segment ? document.getElementById(`segment-${segment.id}`) : null;
  if (!host) {
    host = el("div", "segment segment-prose");
    const actions = body.querySelector(":scope > .segment-actions");
    if (actions) actions.replaceWith(host);
    else body.append(host);
  }
  const work = workById(workId);
  const title = segment ? "Edit prose" : `New prose of ${work?.commentator.shortName ?? workId}`;

  const toolbar = toolbarElement("Formatting", "composer-toolbar");
  const popover = el("div", "composer-popover");
  popover.hidden = true;
  const surface = el("div", "composer-surface");
  const status = el("p", "composer-status");
  status.setAttribute("role", "status");
  const foot = el("div", "inline-editor-foot");
  const actions = toolbarElement(title, "inline-editor-bar");
  const save = iconButton("check", segment ? "Save" : "Publish", () => submit(), "primary");
  actions.append(
    save,
    iconButton("close", "Cancel", () => close()),
  );
  if (segment) actions.append(iconButton("trash", "Delete", () => remove(), "danger"));
  foot.append(actions, el("span", "inline-editor-hint", `${SAVE_KEYS} to save · Esc to cancel`));
  host.classList.add("prose-composer");
  host.setAttribute("dir", "ltr");
  host.replaceChildren(toolbar, popover, surface, status, foot);

  const lang = work?.language ?? "en";
  const editor = new Editor({
    element: surface,
    extensions: commentaryExtensions,
    content: segment ? (segment.body as JSONContent) : "",
    editorProps: {
      attributes: {
        class: "commentary composer-editor",
        "aria-label": title,
        role: "textbox",
        "aria-multiline": "true",
        lang,
        dir: lang === "ar" ? "rtl" : "ltr",
      },
    },
  });
  current = editor;
  buildToolbar(toolbar, editor, popover);
  editor.commands.focus("end");
  surface.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void submit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  });

  function close(): void {
    editor.destroy();
    current = null;
    page.renderWorks();
  }

  async function submit(): Promise<void> {
    const doc = CommentaryDocSchema.safeParse(withoutTrailingEmpty(editor.getJSON()));
    if (!doc.success) {
      status.textContent = "The commentary contains something that cannot be saved.";
      return;
    }
    if (editor.isEmpty) {
      status.textContent = "Write the commentary first.";
      return;
    }
    if (save.getAttribute("aria-disabled") === "true") return;
    save.setAttribute("aria-disabled", "true");
    status.textContent = "Saving…";
    const payload = { hikmahId: page.hikmahId, workId, kind: "prose", body: doc.data };
    try {
      const saved = segment
        ? await api(`/commentaries/${segment.id}`, SavedSchema, { method: "PUT", json: payload })
        : await api("/commentaries", SavedSchema, { method: "POST", json: payload });
      editor.destroy();
      current = null;
      await page.load();
      document.getElementById(`segment-${saved.id}`)?.scrollIntoView({ block: "nearest" });
    } catch (error) {
      status.textContent = error instanceof ApiError ? `Not saved: ${error.message}` : "Not saved.";
      save.removeAttribute("aria-disabled");
    }
  }

  async function remove(): Promise<void> {
    if (!segment || !confirm("Delete this prose?")) return;
    try {
      await api(`/commentaries/${segment.id}`, z.null(), { method: "DELETE" });
      editor.destroy();
      current = null;
      await page.load();
    } catch (error) {
      status.textContent =
        error instanceof ApiError ? `Not deleted: ${error.message}` : "Not deleted.";
    }
  }
}
