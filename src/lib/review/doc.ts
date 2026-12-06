import { reviewQuestions as source } from "../../../data/review-questions.ts";
import { ReviewQuestionsFileSchema, type ReviewQuestion } from "../../schema/review.ts";
import { hikmahByNumber } from "../hikam/data.ts";

export const reviewQuestions = ReviewQuestionsFileSchema.parse(source);

function renderQuestion(q: ReviewQuestion): string[] {
  return [
    `**Question (${q.topic}):** ${q.question}`,
    "",
    ...q.options.map((option, i) => `${i + 1}. ${option}${i === 0 ? " (current)" : ""}`),
    "",
  ];
}

/** docs/translation-review.md, generated from data/review-questions.ts and the base text. */
export function renderReviewDoc(): string {
  const lines = [
    "# Translation review",
    "",
    "Open questions on the English translation, for Dr Yusuf Chaudhary. Each question lists options; the first is the current English.",
    "",
    "Generated from `data/review-questions.ts` by `bun run review-doc`; edit that module, not this file.",
    "",
    "## Whole translation",
    "",
    ...reviewQuestions.general.flatMap(renderQuestion),
  ];
  const numbers = Object.keys(reviewQuestions.aphorisms)
    .map(Number)
    .toSorted((a, b) => a - b);
  for (const number of numbers) {
    const entry = reviewQuestions.aphorisms[String(number)];
    const hikmah = hikmahByNumber(number);
    if (!entry || !hikmah?.english) throw new Error(`aphorism ${number} has no English`);
    lines.push(
      `## ${number}`,
      "",
      `Confidence in the current English: ${entry.confidence}.`,
      "",
      `<p dir="rtl" lang="ar">${hikmah.arabic}</p>`,
      "",
      `> ${hikmah.english.text.replaceAll("\n", "\n> ")}`,
      "",
      ...entry.questions.flatMap(renderQuestion),
    );
  }
  return `${lines.join("\n").trimEnd()}\n`;
}
