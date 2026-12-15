import { z } from "zod";

export const ReviewQuestionSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .describe("Stable identifier, unique across the file."),
  topic: z.enum(["rendering", "arabic-reading", "convention"]),
  question: z.string().min(1),
  options: z
    .array(z.string().min(1))
    .min(2)
    .describe("Choices for the translator; the first is the current English."),
});
export type ReviewQuestion = z.infer<typeof ReviewQuestionSchema>;

export const ReviewQuestionsFileSchema = z
  .object({
    $schema: z.string().optional(),
    general: z.array(ReviewQuestionSchema).describe("Questions about the whole translation."),
    aphorisms: z
      .record(
        z.string().regex(/^[1-9]\d*$/),
        z.object({
          confidence: z.enum(["high", "medium", "low"]),
          questions: z.array(ReviewQuestionSchema).min(1),
        }),
      )
      .describe("Keyed by aphorism number; confidence is in the current English."),
  })
  .refine(
    (file) => {
      const ids = [
        ...file.general,
        ...Object.values(file.aphorisms).flatMap((a) => a.questions),
      ].map((q) => q.id);
      return new Set(ids).size === ids.length;
    },
    { message: "question ids must be unique" },
  );
export type ReviewQuestionsFile = z.infer<typeof ReviewQuestionsFileSchema>;
export type ReviewQuestionsInput = Omit<z.input<typeof ReviewQuestionsFileSchema>, "$schema">;
