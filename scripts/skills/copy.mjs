// Copies Plumbwell's own skills into the template, where a person's agent finds them.
// Usage: node scripts/skills/copy.mjs   (`pnpm skills:copy`, after editing a skill)
// Each copy is emptied first, so a file removed from the source goes too. The copies are committed;
// `pnpm skills:check` fails when one is stale.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { copies, root } from "./files.mjs";

const all = copies();
for (const { source, folder } of all) {
  rmSync(join(root, folder), { recursive: true, force: true });
  for (const [path, text] of source.files) {
    const target = join(root, folder, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
}
console.log(`skills: wrote ${all.length} copies`);
