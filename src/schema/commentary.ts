import { z } from "zod";
import { HAWASHI, isWorkId } from "../lib/commentary/works.ts";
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

/** Matches the `#segment-` and `#note-` links of the aphorism page. */
export const SegmentIdSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const FileSegmentSchema = segmentSchema({
  id: SegmentIdSchema,
  position: z.int().nonnegative(),
  body: CommentaryDocSchema,
});
export type FileSegment = z.infer<typeof FileSegmentSchema>;

/**
 * One work's segments as the repository keeps them in data/commentaries/,
 * keyed by aphorism number, each aphorism's in position order. They are seeded
 * into D1 and exported back from it.
 */
export const CommentaryFileSchema = z
  .object({
    $schema: z.string().optional(),
    workId: WorkIdSchema,
    aphorisms: z.record(
      z.string().regex(/^[1-9]\d*$/),
      z
        .array(FileSegmentSchema)
        .min(1)
        .refine(
          (segments) => segments.every((s, i) => i === 0 || s.position > segments[i - 1]!.position),
          "segments must be in increasing position order",
        ),
    ),
  })
  .refine(
    (file) => new Set(segmentsOf(file).map((s) => s.id)).size === segmentsOf(file).length,
    "segment ids must be unique",
  )
  .refine((file) => file.workId !== HAWASHI || segmentsOf(file).every((s) => s.kind === "note"), {
    message: "the ḥawāshī hold notes on words, not prose",
    path: ["workId"],
  });
export type CommentaryFile = z.infer<typeof CommentaryFileSchema>;

function segmentsOf(file: { aphorisms: Record<string, FileSegment[]> }): FileSegment[] {
  return Object.values(file.aphorisms).flat();
}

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
