import { z } from "zod";
import { isWorkId } from "../lib/commentary/works.ts";
import { AnchorSetSchema } from "./anchor.ts";
import { CommentaryDocSchema } from "./commentary-doc.ts";

export const WorkIdSchema = z
  .string()
  .refine(isWorkId, "not a work in data/commentary-works.ts, nor the site's ḥawāshī");

/**
 * A segment of one commentary work on an aphorism. Prose stands on its own; a
 * note is anchored to words of the aphorism. `position` orders a work's
 * segments on the aphorism.
 */
function segmentSchema<T extends z.ZodRawShape>(fields: T) {
  return z.discriminatedUnion("kind", [
    z.object({ ...fields, kind: z.literal("note"), anchors: AnchorSetSchema }),
    z.object({ ...fields, kind: z.literal("prose"), anchors: z.null() }),
  ]);
}

/** A commentary segment as exported from D1 into data/commentaries.ts. */
export const CommentaryRecordSchema = segmentSchema({
  id: z.string().min(1),
  hikmahId: z.string().regex(/^hikmah-\d{3}$/),
  workId: WorkIdSchema,
  position: z.int().nonnegative(),
  body: CommentaryDocSchema,
  createdAt: z.int().describe("Seconds since the epoch."),
  updatedAt: z.int(),
});
export type CommentaryRecordInput = z.input<typeof CommentaryRecordSchema>;

/** A commentary segment as the API returns it. */
export const CommentarySegmentSchema = segmentSchema({
  id: z.string(),
  hikmahId: z.string(),
  workId: z.string(),
  position: z.int(),
  body: CommentaryDocSchema,
  bodyText: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
});
export type CommentarySegment = z.infer<typeof CommentarySegmentSchema>;
export type NoteSegment = Extract<CommentarySegment, { kind: "note" }>;

/** The translator's decision on a review question, exported into data/review-resolutions.ts. */
export const ReviewResolutionRecordSchema = z.object({
  id: z.string().min(1).describe("The question's id in data/review-questions.ts."),
  resolution: z.string().min(1).nullable(),
  resolvedAt: z.int(),
});
export type ReviewResolutionRecordInput = z.input<typeof ReviewResolutionRecordSchema>;
