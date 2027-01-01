import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitHub Pages project-site path. The repository is named "f4t-movie".
  base: process.env.GITHUB_ACTIONS ? "/f4t-movie/" : "/",
  test: {
    environment: "jsdom",
    globals: true,
    restoreMocks: true,
    clearMocks: true
  }
});
