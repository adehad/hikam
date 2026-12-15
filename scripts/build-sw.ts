/**
 * Bundle sw/sw.ts into dist/sw.js and inject the precache manifest: the shell
 * pages, scripts, styles, fonts and icons. Aphorism pages, the search index and
 * the Qur'an files are cached at run time instead (see sw/sw.ts).
 *
 * Usage: bun scripts/build-sw.ts (after astro build)
 */
import { resolve } from "node:path";
import { injectManifest } from "workbox-build";

const root = resolve(import.meta.dir, "..");
const dist = resolve(root, "dist");
const swPath = resolve(dist, "sw.js");

const bundle = await Bun.build({
  entrypoints: [resolve(root, "sw/sw.ts")],
  target: "browser",
  format: "iife",
  minify: true,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});
if (!bundle.success || !bundle.outputs[0]) {
  throw new AggregateError(bundle.logs, "service worker bundle failed");
}
await Bun.write(swPath, bundle.outputs[0]);

const { count, size, warnings } = await injectManifest({
  swSrc: swPath,
  swDest: swPath,
  globDirectory: dist,
  globPatterns: [
    "{index,glossary,about,author,works,commentators,offline}.html",
    "_astro/*.{js,css}",
    "fonts/*.woff2",
    "*.{png,svg,ico,webmanifest}",
  ],
  // Pages are requested at their extensionless URLs.
  manifestTransforms: [
    (entries) => ({
      manifest: entries.map((entry) => ({
        ...entry,
        url: entry.url.replace(/^index\.html$/, "/").replace(/^(\w+)\.html$/, "/$1"),
      })),
      warnings: [],
    }),
  ],
});
for (const warning of warnings) console.warn(warning);
console.log(`sw.js precaches ${count} files, ${(size / 1024).toFixed(0)} KiB`);
