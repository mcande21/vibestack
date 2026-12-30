import { defineConfig } from "vitest/config";

// The command loop: the only tests that may start a process. They need the packages built, so run
// them with `pnpm test:commands`, which builds first. Never part of `pnpm check`.
export default defineConfig({
  test: {
    name: "commands",
    include: ["packages/*/test/**/*.loop.test.ts", "scripts/harness/**/*.loop.test.mjs"],
    environment: "node",
    testTimeout: 30_000,
  },
});
