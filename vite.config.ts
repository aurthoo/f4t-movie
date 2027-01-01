import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { env } from "node:process";

export default defineConfig({
  plugins: [react()],
  // GitHub Pages project-site path. The repository is named "f4t-movie".
  base: env.GITHUB_ACTIONS ? "/f4t-movie/" : "/"
});
