import { defineConfig } from "astro/config";
import { siteOrigin } from "./src/lib/seo/origin.ts";

export default defineConfig({
  site: siteOrigin(process.env),
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
});
