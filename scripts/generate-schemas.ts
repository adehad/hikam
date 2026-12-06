import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { jsonSchemas, serialise } from "../src/schema/json-schemas.ts";

for (const [name, schema] of Object.entries(jsonSchemas())) {
  const path = resolve(import.meta.dir, "../schemas", name);
  writeFileSync(path, serialise(schema));
  console.log(`wrote ${path}`);
}
