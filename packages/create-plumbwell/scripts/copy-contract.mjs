// Copies the agent contract from packages/plumbwell into this package, so that the two commands
// keep one contract without create-plumbwell needing a second package at run time.
// Usage: node scripts/copy-contract.mjs   (`pnpm --filter create-plumbwell contract:copy`)
// The copies are committed and never edited; test/contract.test.ts fails when one is stale.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "../../plumbwell/src");
const target = join(here, "../src/contract");

for (const name of ["result.ts", "io.ts"]) {
  const header = [
    `// A copy of packages/plumbwell/src/${name}. Do not edit it here: change the original and run`,
    "// `pnpm --filter create-plumbwell contract:copy`. A test fails when the two differ.",
    "",
  ].join("\n");
  writeFileSync(join(target, name), header + readFileSync(join(source, name), "utf8"));
  console.log(`contract: copied ${name}`);
}
