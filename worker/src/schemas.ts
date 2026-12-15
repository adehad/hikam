import { z } from "zod";
import { AnchorSetSchema } from "../../src/schema/anchor.ts";
import { HAWASHI } from "../../src/lib/commentary/works.ts";
import { WorkIdSchema } from "../../src/schema/commentary.ts";
import { CommentaryDocSchema } from "../../src/schema/commentary-doc.ts";
import { GlossaryTermSchema } from "../../src/schema/glossary.ts";

export const HikmahIdSchema = z.string().regex(/^hikmah-\d{3}$/);

export const LoginSchema = z.object({ password: z.string().min(1).max(1024) });

const segmentFields = {
  hikmahId: HikmahIdSchema,
  workId: WorkIdSchema,
  /** Left out, a new segment goes after the work's last on the aphorism, and an edit keeps its place. */
  position: z.int().nonnegative().optional(),
  body: CommentaryDocSchema,
};

/**
 * A commentary segment: a note anchored to words, or prose with no anchors.
 * Term and verse links and the plain text are derived from the body on the server.
 */
export const CommentaryInputSchema = z
  .discriminatedUnion("kind", [
    z.object({ ...segmentFields, kind: z.literal("note"), anchors: AnchorSetSchema }),
    z.object({ ...segmentFields, kind: z.literal("prose"), anchors: z.null().default(null) }),
  ])
  .refine((input) => input.workId !== HAWASHI || input.kind === "note", {
    message: "the ḥawāshī hold notes on words, not prose",
    path: ["kind"],
  });
export type CommentaryInput = z.infer<typeof CommentaryInputSchema>;

/** Every segment of one work on one aphorism, by id, in their new order. */
export const SegmentOrderSchema = z.object({
  ids: z
    .array(z.string().min(1))
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length, "an id is listed twice"),
});

export const GlossaryTermInputSchema = GlossaryTermSchema.omit({ slug: true });

export const BaseTextInputSchema = z.object({
  text: z
    .string()
    .max(20_000)
    .transform((s) => s.normalize("NFC").trim())
    .pipe(z.string().min(1)),
  translator: z.string().trim().min(1).max(200).nullable().default(null),
  note: z.string().trim().min(1).max(2000).nullable().default(null),
});

/** A blank note removes the translator's note. */
export const TranslatorNoteInputSchema = z.object({
  note: z
    .string()
    .max(5000)
    .transform((s) => s.normalize("NFC").trim() || null)
    .nullable(),
});

export const ReviewResolutionSchema = z.object({
  resolved: z.boolean(),
  resolution: z.string().trim().min(1).max(5000).nullable(),
});
