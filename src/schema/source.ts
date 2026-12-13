import { z } from "zod";

const SlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

/** Prose in which `*words*` are set in italics, for titles cited in it. */
const ProseSchema = z.string().min(1);

export const SourceSchema = z.object({
  id: SlugSchema.describe("Stable identifier; the entry's fragment is #source-<id>."),
  short: ProseSchema.describe(
    "How a page cites it: the author, with a short title where the author has several.",
  ),
  citation: ProseSchema.describe("The full entry in the list of sources."),
  url: z.url().optional().describe("Where the work can be read, if anywhere."),
});
export type Source = z.infer<typeof SourceSchema>;
export type SourceInput = z.input<typeof SourceSchema>;

export const SourceRefSchema = z.object({
  source: SlugSchema.describe("The id of an entry in data/sources.ts."),
  locator: z.string().min(1).optional().describe("Volume and page or part, such as ii, 308."),
});
export type SourceRef = z.infer<typeof SourceRefSchema>;

export const SourcesFileSchema = z.object({
  $schema: z.string().optional(),
  sources: z
    .array(SourceSchema)
    .min(1)
    .refine((sources) => new Set(sources.map((s) => s.id)).size === sources.length, {
      message: "source ids must be unique",
    }),
});
