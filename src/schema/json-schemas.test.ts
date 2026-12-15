import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { jsonSchemas, serialise } from "./json-schemas.ts";

test("committed JSON Schemas match the zod schemas", () => {
  for (const [name, schema] of Object.entries(jsonSchemas())) {
    const committed = readFileSync(resolve(import.meta.dir, "../../schemas", name), "utf8");
    expect(committed, `${name} is stale; run bun run schemas`).toBe(serialise(schema));
  }
});
