import { z } from "zod";
import { MARKED_NAME_OF_GOD } from "../lib/text/arabic.ts";
import { GlossarySlugSchema } from "./glossary.ts";

const PRESENTATION_FORMS = /[ﭐ-﷽ﹰ-﻿]/;

export const TermUseSchema = z.object({
  slug: GlossarySlugSchema,
  rendering: z.string().min(1).describe("How this translation renders the term here."),
});

export const TranslationSchema = z.object({
  text: z.string().min(1).describe("Line breaks are meaningful and kept as \n."),
  translator: z.string().min(1),
  notes: z.string().min(1).optional().describe("Translator's note on the reading or rendering."),
  terms: z.array(TermUseSchema).describe("Glossary terms in this aphorism."),
  source: z.string().min(1).optional().describe("Publication or draft the text comes from."),
});
export type Translation = z.infer<typeof TranslationSchema>;

export const HikmahSchema = z.object({
  id: z
    .string()
    .regex(/^hikmah-\d{3}$/)
    .describe("Stable identifier; commentaries reference it."),
  number: z.int().positive(),
  pages: z
    .array(z.int().positive())
    .min(1)
    .describe("Pages of the source PDF that print the Arabic, in reading order."),
  arabic: z
    .string()
    .min(1)
    .refine((s) => s === s.normalize("NFC"), "Arabic must be NFC")
    .refine((s) => !PRESENTATION_FORMS.test(s.replace(/[﴾﴿]/g, "")), {
      message: "Arabic must use base letters, not presentation forms",
    })
    .refine((s) => !new RegExp(MARKED_NAME_OF_GOD).test(s), {
      message: "write the name of God plain (الله), without marks on the lām",
    }),
  english: TranslationSchema.nullable(),
  section: z.string().min(1).optional(),
  notes: z.string().min(1).optional(),
});
export type Hikmah = z.infer<typeof HikmahSchema>;
export type HikmahInput = z.input<typeof HikmahSchema>;

export const HikamFileSchema = z.object({
  $schema: z.string().optional(),
  arabicSource: z.string().min(1).describe("Edition the Arabic was transcribed from."),
  hikam: z.array(HikmahSchema).min(1),
});
export type HikamFile = z.infer<typeof HikamFileSchema>;
