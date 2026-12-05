import { z } from "zod";
import { AnchorSetSchema } from "../../src/schema/anchor.ts";
import { CommentaryDocSchema } from "../../src/schema/commentary-doc.ts";
import { GlossaryTermSchema } from "../../src/schema/glossary.ts";

export const HikmahIdSchema = z.string().regex(/^hikmah-\d{3}$/);

export const LoginSchema = z.object({ password: z.string().min(1).max(1024) });

/** Term and verse links and the plain text are derived from the body on the server. */
export const CommentaryInputSchema = z.object({
  hikmahId: HikmahIdSchema,
  anchors: AnchorSetSchema,
  body: CommentaryDocSchema,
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
