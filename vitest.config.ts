import { defineConfig } from "vitest/config";

// Testing is deliberately light for now: fast unit tests of pure logic only.
// See "Testing, for now" in AGENTS.md before adding a slower kind of test.
export default defineConfig({
  test: {
    include: ["packages/*/{src,test}/**/*.test.ts", "scripts/**/*.test.{mjs,ts}"],
    environment: "node",
    passWithNoTests: true,
  },
});
