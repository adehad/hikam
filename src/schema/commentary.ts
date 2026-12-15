import { z } from "zod";
import { AnchorSetSchema } from "./anchor.ts";
import { CommentaryDocSchema } from "./commentary-doc.ts";

/** A commentary as exported from D1 into data/commentaries.ts. */
export const CommentaryRecordSchema = z.object({
  id: z.string().min(1),
  hikmahId: z.string().regex(/^hikmah-\d{3}$/),
  anchors: AnchorSetSchema,
  body: CommentaryDocSchema,
  createdAt: z.int().describe("Seconds since the epoch."),
  updatedAt: z.int(),
});
export type CommentaryRecordInput = z.input<typeof CommentaryRecordSchema>;

/** The translator's decision on a review question, exported into data/review-resolutions.ts. */
export const ReviewResolutionRecordSchema = z.object({
  id: z.string().min(1).describe("The question's id in data/review-questions.ts."),
  resolution: z.string().min(1).nullable(),
  resolvedAt: z.int(),
});
export type ReviewResolutionRecordInput = z.input<typeof ReviewResolutionRecordSchema>;
