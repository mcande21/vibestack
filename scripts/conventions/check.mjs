// Checks the conventions catalogue: every rule file under conventions/base.
// Usage: node scripts/conventions/check.mjs   (prints one line per problem and exits 1 if there is any)
// The rules are in rules.mjs; this file only reads the folder.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkCatalogue, tierCounts } from "./rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const dir = "conventions/base";

const names = existsSync(join(root, dir)) ? readdirSync(join(root, dir)).sort() : [];
const files = names.map((name) => ({
  path: `${dir}/${name}`,
  text: name.endsWith(".md") ? readFileSync(join(root, dir, name), "utf8") : "",
}));
const { problems, rules } = checkCatalogue(dir, files);

for (const p of problems) console.error(`${p.file}: ${p.problem}`);
if (problems.length > 0) {
  console.error(`Conventions: ${problems.length} problem${problems.length === 1 ? "" : "s"}.`);
  process.exit(1);
}
const counts = tierCounts(rules);
console.log(
  `The conventions catalogue is consistent: ${rules.length} rules (${counts.always} always, ${counts.directory} directory, ${counts["on-demand"]} on demand).`,
);
