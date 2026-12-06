import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const cg = process.env.BUILD_TARGET === "cg";
const analytics = cg ? "./src/platform/cgAnalytics.ts" : "./src/platform/hubAnalytics.ts";

export default defineConfig({
  base: "./",
  resolve: {
    alias: {
      "@analytics": fileURLToPath(new URL(analytics, import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 1600,
    outDir: cg ? "dist-cg" : "dist",
    emptyOutDir: true,
  },
});
