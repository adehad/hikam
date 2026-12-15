import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// The Worker's static assets are the Astro build: Vite copies publicDir into
// the client build, which the plugin uploads as the assets.
export default defineConfig({
  publicDir: "../dist",
  server: { port: 8787 },
  plugins: [cloudflare()],
});
