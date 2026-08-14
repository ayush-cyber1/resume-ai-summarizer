import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Set VITE_BASE_PATH="/your-repo-name/" when building for GitHub Pages
// (project sites are served from a sub-path). Vercel needs no base path.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || "/",
  server: {
    proxy: {
      // Local dev only: forwards /api calls to the Express dev server (server.js).
      "/api": "http://localhost:8787",
    },
  },
});
