import { z } from "zod";

export const GlossarySlugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .describe("Stable identifier: the folded transliteration without the article.");

export const GlossaryTermSchema = z.object({
  slug: GlossarySlugSchema,
  arabic: z.string().min(1),
  transliteration: z.string().min(1).describe("IJMES-style, with full diacritics."),
  rendering: z.string().min(1).describe("Usual English rendering in the translation."),
  note: z.string().min(1).optional(),
});
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;
export type GlossaryTermInput = z.input<typeof GlossaryTermSchema>;

export const GlossaryFileSchema = z.object({
  $schema: z.string().optional(),
  terms: z
    .array(GlossaryTermSchema)
    .min(1)
    .refine((terms) => new Set(terms.map((t) => t.slug)).size === terms.length, {
      message: "glossary slugs must be unique",
    }),
});
export type GlossaryFile = z.infer<typeof GlossaryFileSchema>;
