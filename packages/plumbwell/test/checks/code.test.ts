// The two checks that read the app's code: boundary and imports.
import { describe, expect, it } from "vitest";
import { findBoundaryFaults } from "../../src/checks/boundary.js";
import { findImportFaults } from "../../src/checks/imports.js";
import { importsOf, resolveImport, withoutComments } from "../../src/checks/source.js";
import { appOf } from "./fixtures.js";

const CLIENTS = {
  "src/lib/supabase/client.ts": 'import { createBrowserClient } from "@supabase/ssr";',
  "src/lib/supabase/server.ts": 'import { createServerClient } from "@supabase/ssr";',
  "src/lib/supabase/admin.ts":
    'import "server-only";\nimport { createClient } from "@supabase/supabase-js";',
};
const boundaryOf = (files: Record<string, string>, given = {}) =>
  findBoundaryFaults(appOf({ ...CLIENTS, ...files }, given));
const importsIn = (files: Record<string, string>, given = {}) =>
  findImportFaults(appOf({ ...CLIENTS, ...files }, given));

describe("reading code", () => {
  it("finds every way to import, and leaves out types and comments", () => {
    const code = withoutComments(`
      import a from "a"; import { b,
        c } from 'b';
      import type { T } from "types-only";
      import "side";
      export * from "./again";
      // import x from "commented";
      /* import y from "also"; */
      const url = "https://example.com/x"; const d = await import("later");
      const e = require("old");
    `);
    expect(importsOf(code).map(({ specifier }) => specifier)).toEqual([
      "a",
      "b",
      "side",
      "./again",
      "later",
      "old",
    ]);
  });

  it("follows an import to its file", () => {
    const files = new Set(["src/a/b.tsx", "src/a/index.ts"]);
    expect(resolveImport("src/x.ts", "@/a/b", files)).toBe("src/a/b.tsx");
    expect(resolveImport("src/a/c.ts", "./b.js", files)).toBe("src/a/b.tsx");
    expect(resolveImport("src/a/c.ts", "..", files)).toBe("src");
    expect(resolveImport("src/x.ts", "./a", files)).toBe("src/a/index.ts");
    expect(resolveImport("src/x.ts", "@/gone", files)).toBe("src/gone");
    expect(resolveImport("src/x.ts", "react", files)).toBeUndefined();
  });
});

describe("the boundary check", () => {
  it("lets browser code sign in and call a server action", async () => {
    const files = {
      "src/server/actions/recipes.ts": '"use server";\nimport { db } from "@/lib/supabase/server";',
      "src/features/sign-in/form.tsx": `"use client";
        import { createClient } from "@/lib/supabase/client";
        import { save } from "@/server/actions/recipes";
        const names = Array.from("abc");
        createClient().auth.signOut();`,
    };
    expect(await boundaryOf(files)).toEqual([]);
  });

  it.each([
    ["a database package", 'import { createClient } from "@supabase/supabase-js";'],
    ["another client", 'import { createClient } from "@/lib/supabase/server";'],
    ["a query", 'import { list } from "../../server/queries/recipes";'],
    ["a server-only module", 'import { send } from "@/lib/email";'],
    ["a database address", 'const url = "https://abc.supabase.co";'],
    [
      "the sign-in client for data",
      'import { c } from "@/lib/supabase/client"; c().from("recipes").select();',
    ],
    [
      "the sign-in client for a function",
      'import { c } from "@/lib/supabase/client"; c().rpc("f");',
    ],
  ])("fails browser code that uses %s", async (_what, line) => {
    const failures = await boundaryOf({
      "src/server/queries/recipes.ts": "export const list = 1;",
      "src/lib/email.ts": 'import "server-only";',
      "src/features/recipes/list.tsx": `"use client";\n${line}`,
    });
    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatchObject({
      rule: "bff-browser-never-reaches-data",
      where: { path: "src/features/recipes/list.tsx", line: 2 },
    });
  });

  it("follows what browser code imports, and says who brought it in", async () => {
    const files = {
      "src/features/recipes/list.tsx": '"use client";\nimport { load } from "./load";',
      "src/features/recipes/load.ts": 'import postgres from "postgres";',
    };
    const failures = await boundaryOf(files);
    expect(failures).toHaveLength(1);
    expect(failures[0]?.where).toEqual({ path: "src/features/recipes/load.ts", line: 1 });
    expect(failures[0]?.what).toContain("because src/features/recipes/list.tsx imports it");
    // Asked about the file that brings it in, it still answers.
    const asked = { only: new Set(["src/features/recipes/list.tsx"]) };
    expect(await boundaryOf(files, asked)).toHaveLength(1);
    expect(await boundaryOf(files, { only: new Set(["src/app/page.tsx"]) })).toEqual([]);
  });

  it("passes the two accepted exceptions", async () => {
    const failures = await boundaryOf({
      "src/app/api/webhooks/stripe/route.ts": 'import { admin } from "@/lib/supabase/admin";',
      "src/features/files/upload.tsx": `"use client";
        import { createClient } from "@/lib/supabase/client";
        createClient().storage.from("files").uploadToSignedUrl(path, token, file);`,
    });
    expect(failures).toEqual([]);
  });
});

describe("the imports check", () => {
  it("lets a page put features together and server code use the secret key", async () => {
    expect(
      await importsIn({
        "src/app/page.tsx":
          'import { A } from "@/features/a/a"; import { B } from "@/features/b/b";',
        "src/features/a/a.tsx":
          'import { h } from "./helper"; import { Button } from "@/components/ui/button";',
        "src/features/b/b.tsx": "",
        "src/server/actions/sync.ts":
          '"use server";\nimport { admin } from "@/lib/supabase/admin";',
        "src/lib/supabase/admin.ts": 'import "server-only";\nprocess.env.SUPABASE_SECRET_KEY;',
      }),
    ).toEqual([]);
  });

  it("fails a feature that imports another, and shared code that imports a feature", async () => {
    const failures = await importsIn({
      "src/features/a/a.tsx": 'import { b } from "../b/b";',
      "src/features/b/b.tsx": "",
      "src/components/card.tsx": 'import { b } from "@/features/b/b";',
    });
    expect(failures.map(({ what }) => what)).toEqual([
      'Shared code imports the feature "b".',
      'The feature "a" imports the feature "b".',
    ]);
  });

  it("fails the secret key outside its module or in browser code", async () => {
    const failures = await importsIn({
      "src/lib/report.ts": 'import { admin } from "./supabase/admin";',
      "src/server/queries/a.ts": "const k = process.env.SUPABASE_SECRET_KEY;",
      "src/lib/supabase/admin.ts": 'import { createClient } from "@supabase/supabase-js";',
    });
    expect(failures.map(({ rule, where }) => [rule, where.path])).toEqual([
      ["key-secret-one-module", "src/lib/report.ts"],
      ["key-secret-one-module", "src/lib/supabase/admin.ts"],
      ["key-secret-one-module", "src/server/queries/a.ts"],
    ]);
  });
});
