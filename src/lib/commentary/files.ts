import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CommentaryFileSchema, type CommentaryFile } from "../../schema/commentary.ts";

/** Where a work's segments are kept, relative to the repository root. */
export function commentaryFilePath(workId: string): string {
  return `data/commentaries/${workId}.json`;
}

/** The `$schema` a commentary file names, relative to the file. */
export const COMMENTARY_FILE_SCHEMA = "../../schemas/commentary.schema.json";

/** Every work's file in data/commentaries/, validated, ordered by work id. */
export function readCommentaryFiles(root: string): CommentaryFile[] {
  const dir = resolve(root, "data/commentaries");
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .toSorted()
    .map((name) => {
      const file = CommentaryFileSchema.parse(JSON.parse(readFileSync(resolve(dir, name), "utf8")));
      if (commentaryFilePath(file.workId) !== `data/commentaries/${name}`) {
        throw new Error(`data/commentaries/${name} holds the segments of ${file.workId}`);
      }
      return file;
    });
}

export function hikmahId(aphorism: number | string): string {
  return `hikmah-${String(aphorism).padStart(3, "0")}`;
}
