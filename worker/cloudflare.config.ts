import { bindings, defineConfig } from "cf/config";
import { DATABASES } from "./d1.ts";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

// One Worker serves the static site (see vite.config.ts) and the API under /api.
export default defineConfig(({ isPreview }) => ({
  accountId: "a2ea9216e46f153b689b3119c7533367",
  worker: {
    name: "hikam",
    compatibilityDate: "2026-11-20",
    entrypoint,
    workersDev: true,
    previewUrls: true,
    assets: { notFoundHandling: "404-page", runWorkerFirst: ["/api/*"] },
    env: {
      DB: bindings.d1(isPreview ? DATABASES.preview : DATABASES.production),
    },
  },
}));
