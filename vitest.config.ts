import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",

    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],

    globals: false,

    testTimeout: 15000,
    hookTimeout: 30000,

    coverage: {
      provider: "v8",
      include: ["src/modules/auth/**/*.ts"],
      exclude: ["**/*.test.ts", "**/*.d.ts"],
      reporter: ["text", "html", "lcov"],
      thresholds: {
        lines: 85,
        functions: 85,
        branches: 80,
        statements: 85,
      },
    },

    clearMocks: true,
    restoreMocks: true,
  },
});
