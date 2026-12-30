import { defineConfig } from "vitest/config";

// Unit tests only: fast, pure logic, part of `pnpm check`. A test that starts a process is a loop
// test (`*.loop.test.*`) and runs from vitest.commands.config.ts under `pnpm test:commands`.
// See "Testing" in AGENTS.md before adding a slower kind of test.
export default defineConfig({
  test: {
    include: ["packages/*/{src,test}/**/*.test.ts", "scripts/**/*.test.{mjs,ts}"],
    exclude: ["**/node_modules/**", "**/dist/**", "**/*.loop.test.*"],
    environment: "node",
    passWithNoTests: true,
  },
});
