import { expect, test } from "bun:test";
import { getSchema } from "@tiptap/core";
import { Node } from "@tiptap/pm/model";
import { CommentaryDocSchema } from "../../schema/commentary-doc.ts";
import { commentaryExtensions } from "./extensions.ts";

test("the editor keeps a Qur'an quotation and the verses it cites", () => {
  const doc = {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "قال تعالى: " },
          {
            type: "text",
            text: "﴿فأما من أعطى واتقى﴾",
            marks: [{ type: "quran", attrs: { surah: 92, ayahStart: 5, ayahEnd: 10 } }],
          },
        ],
      },
    ],
  };
  const edited = Node.fromJSON(getSchema(commentaryExtensions), doc).toJSON() as unknown;
  expect(CommentaryDocSchema.parse(edited)).toEqual(CommentaryDocSchema.parse(doc));
});
