import { defineConfig, minimal2023Preset } from "@vite-pwa/assets-generator/config";

const lapis = { resizeOptions: { background: "#22407a" } };

// Writes the app icons next to the mark: bun run pwa-assets
export default defineConfig({
  headLinkOptions: { preset: "2023" },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, ...lapis },
    apple: { ...minimal2023Preset.apple, ...lapis },
  },
  images: ["public/favicon.svg"],
});
