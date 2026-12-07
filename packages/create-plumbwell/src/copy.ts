// Reads and writes the template's files. The edge around src/template.ts, which holds the rules.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import type { AppName } from "./app-name.js";
import { MARKER } from "./plan.js";
import { FILES_WITH_THE_NAME, ownName, projectFile, withAppName } from "./template.js";

/**
 * Every file under `folder`, each as the list of names from the folder down to it, in a steady
 * order. Throws on anything that is neither a file nor a folder: a template holds no links.
 */
export function filesUnder(
  folder: string,
  isLeftOut: (name: string) => boolean = () => false,
): string[][] {
  const found: string[][] = [];
  const walk = (names: string[]) => {
    const entries = readdirSync(join(folder, ...names), { withFileTypes: true });
    for (const entry of entries.sort((a, b) => (a.name < b.name ? -1 : 1))) {
      if (isLeftOut(entry.name)) continue;
      const path = [...names, entry.name];
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) found.push(path);
      else throw new Error(`The template holds something that is not a file: ${path.join("/")}`);
    }
  };
  walk([]);
  return found;
}

/**
 * Copies the packed template into `target` with the app's name in it, and writes the marker
 * file last, so that a copy that was cut short is never taken for a finished one.
 */
export function copyTemplate(
  template: string,
  target: string,
  name: AppName,
  templateVersion: string,
): void {
  if (!existsSync(template)) {
    throw new Error(`The template is not in the package (${template}). Build the package first.`);
  }
  for (const stored of filesUnder(template)) {
    const names = stored.map(ownName);
    const path = names.join("/");
    const to = join(target, ...names);
    mkdirSync(dirname(to), { recursive: true });
    if (FILES_WITH_THE_NAME.includes(path)) {
      const text = readFileSync(join(template, ...stored), "utf8");
      writeFileSync(to, withAppName(path, text, name));
    } else {
      copyFileSync(join(template, ...stored), to);
    }
  }
  const marker = join(target, ...MARKER.split("/"));
  mkdirSync(dirname(marker), { recursive: true });
  writeFileSync(marker, projectFile(templateVersion));
}
