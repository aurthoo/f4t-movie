import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    restoreMocks: true,
    clearMocks: true,
    // Playwright owns browser specs; Vitest should only discover unit tests.
    exclude: [...configDefaults.exclude, "tests/e2e/**"]
  }
});
