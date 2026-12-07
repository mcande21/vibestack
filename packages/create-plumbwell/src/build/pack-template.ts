// Copies templates/default into this package as `template`, so that the template travels inside
// the package (docs/conventions.md, section 3: one source, and the copy is never edited).
// Usage, after `tsc`: node dist/build/pack-template.js           (part of the package's build)
//                     node dist/build/pack-template.js --check   (exits 1 when the copy is stale)
// It also proves the template still has a place for the app's name, so that a drift between the
// template and the scaffolder stops the build and never reaches a person.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { filesUnder } from "../copy.js";
import { FILES_WITH_THE_NAME, isLeftOut, storedName, withAppName } from "../template.js";

// From dist/build to the package's folder, and from there to the repository's template.
const packageFolder = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const source = join(packageFolder, "..", "..", "templates", "default");
const copy = join(packageFolder, "template");
const checkOnly = process.argv.includes("--check");

const files = filesUnder(source, isLeftOut);
const stored = files.map((names) => names.map(storedName));

for (const path of FILES_WITH_THE_NAME) {
  const text = readFileSync(join(source, ...path.split("/")), "utf8");
  withAppName(path, text, { folder: "check", shown: "Check" });
}

if (checkOnly) {
  // Sorted, because a stored name does not sort where its own name does.
  const have = (existsSync(copy) ? filesUnder(copy) : []).map((names) => names.join("/")).sort();
  const want = stored.map((names) => names.join("/")).sort();
  const same =
    have.length === want.length &&
    want.every((path, index) => have[index] === path) &&
    files.every((names, index) =>
      readFileSync(join(source, ...names)).equals(
        readFileSync(join(copy, ...(stored[index] ?? []))),
      ),
    );
  if (!same) {
    console.error(
      "template: the copy in packages/create-plumbwell/template is not current. Run `pnpm --filter create-plumbwell build`.",
    );
    process.exitCode = 1;
  } else {
    console.log(`template: the copy is current (${files.length} files)`);
  }
} else {
  rmSync(copy, { recursive: true, force: true });
  files.forEach((names, index) => {
    const to = join(copy, ...(stored[index] ?? []));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(source, ...names), to);
  });
  console.log(`template: copied ${files.length} files into the package`);
}
