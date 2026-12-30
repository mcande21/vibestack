// The `boundary` check: code that can load in a browser reaches data only through the app's own
// server (decision record 0007 of Plumbwell; the rule `bff-browser-never-reaches-data`). A file is
// browser code when it says "use client", or when such a file imports it. A 'use server' file is a
// call to the server, so the trail stops there. The two accepted exceptions need no marker: a
// webhook arrives at a Route Handler, which is server code, and a large upload goes to an address
// the server issued, through `uploadToSignedUrl`.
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

/** The one database client browser code may import. It only signs in and out. */
export const SIGN_IN_CLIENT = "src/lib/supabase/client";
const CLIENTS = "src/lib/supabase/";
const SERVER = "src/server/";

/** Packages that open a connection to a database, by name or by what their name starts with. */
const DATABASE_PACKAGES =
  /^(@supabase\/|postgres$|pg$|pg-|drizzle-orm|@prisma\/|kysely|mysql2?$|mongodb$|@neondatabase\/|@vercel\/postgres|@libsql\/)/;
const DATABASE_ADDRESS =
  /postgres(?:ql)?:\/\/|https?:\/\/[\w${}.-]*\.supabase\.(?:co|in)\b|\/rest\/v1\b/g;

const FIX =
  "Put the read in src/server/queries or the write in src/server/actions, and have this component receive the result as props or call the action. Browser code may import only the sign-in client, src/lib/supabase/client.";

/** Uses of the sign-in client for data: a table, a function or a file. */
function dataCalls(code: string): number[] {
  // The accepted upload: storage, a bucket, and an address the server issued.
  const rest = code.replace(
    /\.\s*storage\s*\.\s*from\s*\([^)]*\)\s*\.\s*uploadToSignedUrl\b/g,
    (found) => " ".repeat(found.length),
  );
  const calls = [...rest.matchAll(/(\w*)\s*\.\s*(?:from\s*\(\s*["'`]|rpc\s*\()/g)];
  return calls
    .filter((m) => !["Array", "Buffer", "Object"].includes(m[1] ?? ""))
    .map((m) => m.index);
}

export async function findBoundaryFaults(input: CheckInput): Promise<Failure[]> {
  const files = new Set(input.files);
  const codeOf = new Map<string, string>();
  for (const path of input.files.filter(isAppCode)) {
    const text = await input.read(path);
    if (text !== undefined) codeOf.set(path, withoutComments(text));
  }

  // Every file the browser can load, with the file that brought it in.
  const broughtBy = new Map<string, string | undefined>();
  const queue: string[] = [];
  for (const [path, code] of codeOf) {
    if (!hasDirective(code, "use client")) continue;
    broughtBy.set(path, undefined);
    queue.push(path);
  }
  const failures: Failure[] = [];
  const say = (path: string, line: number, what: string) => {
    const trail = [path];
    for (let by = broughtBy.get(path); by !== undefined; by = broughtBy.get(by)) trail.push(by);
    if (!isAsked(input, ...trail)) return;
    const why = trail.length > 1 ? ` It loads in the browser because ${trail[1]} imports it.` : "";
    failures.push({
      rule: "bff-browser-never-reaches-data",
      where: { path, line },
      what: `${what}${why}`,
      fix: FIX,
    });
  };

  for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
    const code = codeOf.get(path) ?? "";
    const isSignInClient = withoutEnding(path) === SIGN_IN_CLIENT;
    let importsSignIn = false;
    for (const { specifier, index } of importsOf(code)) {
      const target = resolveImport(path, specifier, files);
      const line = lineAt(code, index);
      if (target === undefined) {
        if (DATABASE_PACKAGES.test(specifier) && !isSignInClient) {
          say(path, line, `This browser code imports the database package "${specifier}".`);
        }
        continue;
      }
      if (withoutEnding(target) === SIGN_IN_CLIENT) importsSignIn = true;
      const targetCode = codeOf.get(target);
      // A server action is called over the network, so nothing of it loads in the browser.
      if (targetCode !== undefined && hasDirective(targetCode, "use server")) continue;
      const serverOnly =
        targetCode !== undefined &&
        importsOf(targetCode).some((found) => found.specifier === "server-only");
      const otherClient = target.startsWith(CLIENTS) && withoutEnding(target) !== SIGN_IN_CLIENT;
      if (otherClient || target.startsWith(SERVER) || serverOnly) {
        say(path, line, `This browser code imports ${target}, which belongs to the server.`);
        continue;
      }
      if (targetCode !== undefined && !broughtBy.has(target)) {
        broughtBy.set(target, path);
        queue.push(target);
      }
    }
    for (const m of code.matchAll(DATABASE_ADDRESS)) {
      say(path, lineAt(code, m.index), "This browser code names a database address.");
    }
    if (importsSignIn) {
      for (const index of dataCalls(code)) {
        say(path, lineAt(code, index), "This browser code uses the sign-in client to reach data.");
      }
    }
  }
  return failures;
}

export const boundary: Check = {
  name: "boundary",
  rules: ["bff-browser-never-reaches-data"],
  fast: true,
  bypassable: true,
  run: async (input) => ({ failures: await findBoundaryFaults(input) }),
};
