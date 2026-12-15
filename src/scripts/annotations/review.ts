import { z } from "zod";
import {
  ApiError,
  ReviewQuestionsResponseSchema,
  api,
  type ReviewQuestion,
} from "../../lib/api-client.ts";
import { closeButton, el, textButton, type AphorismPage } from "./page.ts";

const TOPIC: Record<string, string> = {
  rendering: "Rendering",
  "arabic-reading": "Reading of the Arabic",
  convention: "Convention",
};

/** A flag for the master when the translator has open questions on this aphorism. */
export async function initReviewFlag(page: AphorismPage): Promise<void> {
  let questions: ReviewQuestion[];
  try {
    ({ questions } = await api(
      `/hikam/${page.hikmahId}/review-questions`,
      ReviewQuestionsResponseSchema,
    ));
  } catch {
    return;
  }
  if (questions.length === 0) return;

  const flag = el("button", "review-flag");
  flag.type = "button";
  flag.setAttribute("aria-controls", page.panel.id);
  const label = () => {
    const open = questions.filter((q) => q.resolvedAt === null).length;
    flag.textContent =
      open === 0 ? "⚑ Questions resolved" : `⚑ ${open} open question${open === 1 ? "" : "s"}`;
    flag.classList.toggle("resolved", open === 0);
  };
  label();
  flag.addEventListener("click", () => show());
  page.masterTools.prepend(flag);

  function show(): void {
    const panel = page.showPanel(null, "Review questions");
    page.openId = null;
    const head = el("div", "h-kind");
    head.append(
      el("span", "tag", "Questions for the translator"),
      closeButton(() => page.closePanel()),
    );
    const list = el("ol", "review-list");
    for (const question of questions) list.append(item(question));
    panel.append(head, list);
    panel.focus();
  }

  function item(question: ReviewQuestion): HTMLLIElement {
    const li = el("li", question.resolvedAt === null ? "review-item" : "review-item resolved");
    li.append(el("p", "review-question", question.question));
    li.append(el("p", "review-context", TOPIC[question.topic] ?? question.topic));
    const note = el("textarea");
    note.rows = 2;
    note.value = question.resolution ?? "";
    note.setAttribute("aria-label", "Resolution note");
    note.placeholder = "Decision or note";
    if (question.options.length > 0) {
      const options = el("ul", "review-options");
      for (const [i, option] of question.options.entries()) {
        const text = i === 0 ? `${option} (current)` : option;
        const choose = textButton(text, () => {
          note.value = option;
          note.focus();
        });
        const optionItem = el("li");
        optionItem.append(choose);
        options.append(optionItem);
      }
      li.append(options);
    }
    const status = el("span", "h-status");
    status.setAttribute("role", "status");
    const resolved = question.resolvedAt !== null;
    const save = (resolve: boolean) => async () => {
      try {
        await api(
          `/review-questions/${encodeURIComponent(question.id)}`,
          z.object({ resolved: z.boolean() }),
          { method: "PUT", json: { resolved: resolve, resolution: note.value.trim() || null } },
        );
        Object.assign(question, {
          resolvedAt: resolve ? Math.floor(Date.now() / 1000) : null,
          resolution: note.value.trim() || null,
        });
        li.replaceWith(item(question));
        label();
      } catch (error) {
        status.textContent = error instanceof ApiError ? error.message : "Not saved.";
      }
    };
    const actions = el("div", "h-foot");
    actions.append(
      status,
      resolved
        ? textButton("Reopen", save(false))
        : textButton("Mark resolved", save(true), "primary"),
    );
    if (resolved) actions.append(textButton("Update note", save(true)));
    li.append(note, actions);
    return li;
  }
}
