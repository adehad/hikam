import { z } from "zod";
import { LanguageSchema } from "./anchor.ts";
import { CommentaryDocSchema } from "./commentary-doc.ts";
import { SourceRefSchema } from "./source.ts";

/** Prose in which `*words*` are set in italics, for titles cited in it. */
const ProseSchema = z.string().min(1);

const YearSchema = z.int().positive();

export const CommentatorSchema = z.object({
  name: z.string().min(1).describe("Full name, as in the heading of the biography."),
  shortName: z.string().min(1).describe("Name used in lists, such as al-Sharnūbī."),
  nameArabic: z.string().min(1),
  born: z
    .object({
      ah: YearSchema.optional(),
      ce: YearSchema,
      circa: z.literal(true).optional(),
    })
    .optional(),
  died: z.object({ ah: YearSchema, ce: YearSchema }),
  bio: z.array(ProseSchema).min(1).describe("Paragraphs of the biography."),
  bioSources: z.array(SourceRefSchema).min(1).describe("Sources of the biography."),
});
export type Commentator = z.infer<typeof CommentatorSchema>;

export const CommentaryWorkSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .describe("Stable identifier; commentary segments in D1 reference it as work_id."),
    commentator: CommentatorSchema,
    title: z.string().min(1),
    titleArabic: z.string().min(1),
    language: LanguageSchema.describe("Language the commentary is given in on this site."),
    translator: z.string().min(1).nullable(),
    sourceNote: ProseSchema.optional().describe(
      "Where the text comes from; shown under the work on the Commentators page.",
    ),
    aphorismNotes: z
      .record(z.string().regex(/^[1-9]\d*$/), ProseSchema)
      .optional()
      .describe(
        "Notes on the text of particular aphorisms, keyed by number; shown on that aphorism.",
      ),
    muqaddima: CommentaryDocSchema.optional().describe(
      "The commentator's introduction; offered on the first aphorism.",
    ),
    coverage: z
      .object({
        first: z.int().positive(),
        last: z.int().positive(),
        missing: z
          .array(z.int().positive())
          .min(1)
          .optional()
          .describe("Aphorisms in the range that the commentary has no section on."),
      })
      .refine((c) => c.last >= c.first, { message: "last is before first" })
      .refine((c) => (c.missing ?? []).every((n) => n > c.first && n < c.last), {
        message: "a missing aphorism lies inside the range",
      })
      .optional()
      .describe("The aphorisms the site has this commentary on so far; all of them when absent."),
    available: z.boolean().describe("False while the commentary is still being prepared."),
  })
  .refine((w) => !w.available || w.sourceNote !== undefined, {
    message: "an available commentary must cite its source",
    path: ["sourceNote"],
  })
  .refine((w) => (w.language === "en") === (w.translator !== null), {
    message: "an English commentary names its translator; an Arabic one has none",
    path: ["translator"],
  });
export type CommentaryWork = z.infer<typeof CommentaryWorkSchema>;
export type CommentaryWorkInput = z.input<typeof CommentaryWorkSchema>;

export const CommentaryWorksFileSchema = z.object({
  $schema: z.string().optional(),
  works: z
    .array(CommentaryWorkSchema)
    .min(1)
    .refine((works) => new Set(works.map((w) => w.id)).size === works.length, {
      message: "work ids must be unique",
    }),
});
