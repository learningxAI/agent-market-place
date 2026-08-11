import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base ("./") so the built assets resolve correctly whether the
// site is served from a domain root (Cloudflare Pages) or a subpath
// (GitHub Pages project sites, e.g. username.github.io/agent-depot/).
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: "dist",
  },
});
