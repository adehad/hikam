import { z } from "zod";
import { AnchorSetSchema } from "../schema/anchor.ts";
import { CommentaryDocSchema } from "../schema/commentary-doc.ts";

/** Shapes returned by the API in worker/. */
export const GlossaryEntrySchema = z.object({
  slug: z.string(),
  arabic: z.string(),
  transliteration: z.string(),
  rendering: z.string(),
  note: z.string().nullable(),
  backlinks: z.array(z.object({ commentaryId: z.string(), hikmahId: z.string() })),
});
export type GlossaryEntry = z.infer<typeof GlossaryEntrySchema>;

export const GlossaryResponseSchema = z.object({ terms: z.array(GlossaryEntrySchema) });

export const CommentarySchema = z.object({
  id: z.string(),
  hikmahId: z.string(),
  anchors: AnchorSetSchema,
  body: CommentaryDocSchema,
  createdAt: z.number(),
  updatedAt: z.number(),
});
export type Commentary = z.infer<typeof CommentarySchema>;

export const CommentariesResponseSchema = z.object({ commentaries: z.array(CommentarySchema) });

export const RevisionSchema = z.object({
  id: z.number(),
  text: z.string(),
  translator: z.string().nullable(),
  note: z.string().nullable(),
  createdAt: z.number(),
});
export type Revision = z.infer<typeof RevisionSchema>;

/** A null note is one removed on the site. */
export const TranslatorNoteSchema = z.object({
  note: z.string().nullable(),
  createdAt: z.number(),
});

export const BaseTextResponseSchema = z.object({
  ar: RevisionSchema.nullable(),
  en: RevisionSchema.nullable(),
  translatorNote: TranslatorNoteSchema.nullable(),
});

export const RevisionHistorySchema = z.object({ revisions: z.array(RevisionSchema) });

export const ReviewQuestionSchema = z.object({
  id: z.string(),
  topic: z.string(),
  question: z.string(),
  options: z.array(z.string()),
  resolvedAt: z.number().nullable(),
  resolution: z.string().nullable(),
});
export type ReviewQuestion = z.infer<typeof ReviewQuestionSchema>;

export const ReviewQuestionsResponseSchema = z.object({
  questions: z.array(ReviewQuestionSchema),
});

export const SessionSchema = z.object({ authenticated: z.boolean() });

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** JSON request to /api; throws ApiError with the server's message on failure. */
export async function api<T extends z.ZodType>(
  path: string,
  schema: T,
  init: { method?: string; json?: unknown } = {},
): Promise<z.infer<T>> {
  const response = await fetch(`/api${path}`, {
    method: init.method ?? "GET",
    credentials: "same-origin",
    ...(init.json === undefined
      ? {}
      : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(init.json) }),
  });
  const body: unknown = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
        ? body.error
        : `HTTP ${response.status}`;
    throw new ApiError(response.status, message);
  }
  return schema.parse(body);
}
