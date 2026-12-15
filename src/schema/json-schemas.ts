import { z } from "zod";
import { AnchorSetSchema } from "./anchor.ts";
import { GlossaryFileSchema } from "./glossary.ts";
import { HikamFileSchema } from "./hikmah.ts";
import { ReviewQuestionsFileSchema } from "./review.ts";

/** JSON Schema files published under `schemas/`, keyed by file name. */
export function jsonSchemas(): Record<string, unknown> {
  return {
    "hikam.schema.json": z.toJSONSchema(HikamFileSchema, { io: "input" }),
    "anchors.schema.json": z.toJSONSchema(AnchorSetSchema, { io: "input" }),
    "glossary.schema.json": z.toJSONSchema(GlossaryFileSchema, { io: "input" }),
    "review-questions.schema.json": z.toJSONSchema(ReviewQuestionsFileSchema, { io: "input" }),
  };
}

export function serialise(schema: unknown): string {
  return `${JSON.stringify(schema, null, 2)}\n`;
}
