import type { ReviewQuestionsInput } from "../../src/schema/review.ts";

export const reviewQuestions = {
  general: [
    {
      id: "fixture-general",
      topic: "convention",
      question: "Capitalise divine pronouns throughout?",
      options: ["He, His", "he, his"],
    },
  ],
  aphorisms: {
    "6": {
      confidence: "medium",
      questions: [
        {
          id: "fixture-6-ijaba",
          topic: "rendering",
          question: "Should ijāba be 'a response' or 'an answer'?",
          options: ["a response", "an answer"],
        },
        {
          id: "fixture-6-ilhah",
          topic: "rendering",
          question: "Is ilḥāḥ 'persistence' or 'insistence' in supplication?",
          options: ["persistence", "insistence"],
        },
      ],
    },
  },
} satisfies ReviewQuestionsInput;
