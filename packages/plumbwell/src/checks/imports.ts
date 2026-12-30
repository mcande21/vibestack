// The `imports` check: a feature does not import another, nothing shared imports a feature, and the
// secret key stays in its one module, reached only from server code.
import type { Check, CheckInput, Failure } from "./check.js";
import { isAsked, lineAt } from "./check.js";
import {
  hasDirective,
  importsOf,
  isAppCode,
  resolveImport,
  withoutComments,
  withoutEnding,
} from "./source.js";

const FEATURES = "src/features/";
/** Shared places. `src/app` is not one: it puts features together. */
const SHARED = ["src/components/", "src/lib/", "src/server/", "src/types/"];
export const SECRET_MODULE = "src/lib/supabase/admin";
const SETTINGS_MODULE = "src/lib/env";
/** The secret key's setting, by its name and by the name `src/lib/env.ts` gives it. */
const SECRET_SETTING = /\bSUPABASE_SECRET_KEY\b|\bsupabaseSecretKey\b/;

export function featureOf(path: string): string | undefined {
  return path.startsWith(FEATURES) ? path.slice(FEATURES.length).split("/")[0] : undefined;
}

export async function findImportFaults(input: CheckInput): Promise<Failure[]> {
  const files = new Set(input.files);
  const failures: Failure[] = [];
  for (const path of input.files.filter(isAppCode)) {
    if (!isAsked(input, path)) continue;
    const text = await input.read(path);
    if (text === undefined) continue;
    const code = withoutComments(text);
    const imports = importsOf(code);
    const isServer =
      !hasDirective(code, "use client") &&
      (path.startsWith("src/server/") ||
        /^src\/app\/(?:.*\/)?route\.[jt]s$/.test(path) ||
        hasDirective(code, "use server") ||
        imports.some(({ specifier }) => specifier === "server-only"));

    for (const { specifier, index } of imports) {
      const target = resolveImport(path, specifier, files);
      if (target === undefined) continue;
      const where = { path, line: lineAt(code, index) };
      const own = featureOf(path);
      const other = featureOf(target);
      if (other !== undefined && own !== other) {
        const shared = SHARED.some((place) => path.startsWith(place));
        if (own !== undefined || shared) {
          failures.push({
            rule: "struct-by-feature",
            where,
            what:
              own === undefined
                ? `Shared code imports the feature "${other}".`
                : `The feature "${own}" imports the feature "${other}".`,
            fix: `Move what is needed out of ${FEATURES}${other} to its shared place (src/components for interface parts, src/lib for helpers) and import it from there.`,
          });
        }
      }
      if (withoutEnding(target) === SECRET_MODULE && !isServer) {
        failures.push({
          rule: "key-secret-one-module",
          where,
          what: "This file imports the client that holds the secret key and is not marked as server code.",
          fix: `Use the server client, which acts as the signed-in person, so Row Level Security applies. Only server-only code that handles a table no person reads directly may import ${SECRET_MODULE}.`,
        });
      }
    }

    const module = withoutEnding(path);
    if (module === SECRET_MODULE && !imports.some(({ specifier }) => specifier === "server-only")) {
      failures.push({
        rule: "key-secret-one-module",
        where: { path, line: 1 },
        what: "The module that holds the secret key is not marked as server code.",
        fix: 'Add import "server-only"; as its first line.',
      });
    }
    const named = SECRET_SETTING.exec(code);
    if (named !== null && module !== SECRET_MODULE && module !== SETTINGS_MODULE) {
      failures.push({
        rule: "key-secret-one-module",
        where: { path, line: lineAt(code, named.index) },
        what: "This file reads the secret key itself.",
        fix: `Remove it. Only ${SECRET_MODULE} reads the secret key; use the server client, which acts as the signed-in person.`,
      });
    }
  }
  return failures;
}

export const imports: Check = {
  name: "imports",
  rules: ["struct-by-feature", "key-secret-one-module"],
  fast: true,
  bypassable: true,
  run: async (input) => ({ failures: await findImportFaults(input) }),
};
