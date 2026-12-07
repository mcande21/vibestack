// Copies the base rules from conventions/base into the template's conventions skill, so that a
// new app arrives with its rule files (docs/conventions.md, section 3: one source, and the copy
// is never edited). The folder is emptied first, so a rule removed from the catalogue goes too.
// Usage: node scripts/copy-conventions.mjs   (`pnpm --filter plumbwell conventions:copy`)
// The copies are committed; test/conventions/template.test.ts fails when one is stale. After a
// copy, build the package and run `plumbwell conventions build` in templates/default.
import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "../../../conventions/base");
const target = join(here, "../../../templates/default/.agents/skills/plumb-conventions/rules");

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
const names = readdirSync(source)
  .filter((name) => name.endsWith(".md"))
  .sort();
for (const name of names) copyFileSync(join(source, name), join(target, name));
console.log(`conventions: copied ${names.length} rule files into the template`);
