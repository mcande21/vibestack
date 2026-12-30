// Where Plumbwell's own skills are and where they are copied to. Read by check.mjs and copy.mjs, so
// that what is copied and what is compared can never differ. Reads files; decides nothing.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const TEMPLATE = "templates/default";
/** The two folders agents look in. A link would break on Windows, so both hold real files. */
export const SKILL_FOLDERS = [`${TEMPLATE}/.agents/skills`, `${TEMPLATE}/.claude/skills`];
/** Written in the template, where its rule files are copied and built. */
export const IN_TEMPLATE = "plumb-conventions";

export function foldersIn(folder) {
  if (!existsSync(join(root, folder))) return [];
  return readdirSync(join(root, folder), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

/** Every file under a folder, by its path from there with "/". */
export function filesIn(folder) {
  const files = new Map();
  const walk = (inside) => {
    for (const entry of readdirSync(join(root, folder, inside), { withFileTypes: true })) {
      const path = inside === "" ? entry.name : `${inside}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else files.set(path, readFileSync(join(root, folder, path), "utf8").replace(/\r\n/g, "\n"));
    }
  };
  walk("");
  return files;
}

export function skillAt(folder) {
  if (!existsSync(join(root, folder))) return undefined;
  return { folder, name: folder.split("/").at(-1), files: filesIn(folder) };
}

/** Each copy that must exist: { source, folder }. */
export function copies() {
  const own = foldersIn("skills").map((name) => skillAt(`skills/${name}`));
  const out = own.flatMap((source) =>
    SKILL_FOLDERS.map((folder) => ({ source, folder: `${folder}/${source.name}` })),
  );
  // Its text names every other file by the path from the app's root, so the second copy holds the
  // one file and the rules are in one place.
  const [first, second] = SKILL_FOLDERS;
  const conventions = skillAt(`${first}/${IN_TEMPLATE}`);
  const text = conventions?.files.get("SKILL.md");
  if (text !== undefined)
    out.push({
      source: { ...conventions, files: new Map([["SKILL.md", text]]) },
      folder: `${second}/${IN_TEMPLATE}`,
    });
  for (const plugin of foldersIn("plugins"))
    for (const name of foldersIn(`plugins/${plugin}/skills`)) {
      const source = own.find((one) => one.name === name);
      if (source !== undefined) out.push({ source, folder: `plugins/${plugin}/skills/${name}` });
    }
  return out;
}
