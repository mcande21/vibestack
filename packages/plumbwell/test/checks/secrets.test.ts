import { describe, expect, it } from "vitest";
import { findSecrets, keysIn } from "../../src/checks/secrets.js";
import { keyShaped } from "../helpers.js";
import { appOf } from "./fixtures.js";

const long = (n: number) => "a1B2c3D4e5".repeat(8).slice(0, n);

// Each is built here, so that no key-shaped literal is in this file.
const KEYS = {
  "a Supabase secret key": keyShaped(),
  "a Supabase access token": `${"sb"}p_${long(40)}`,
  "a signed token, such as an old Supabase key": [
    `ey${"J"}${long(20)}`,
    `ey${"J"}${long(30)}`,
    long(43),
  ].join("."),
  "a Vercel token": `${"vc"}p_${long(56)}`,
  "a GitHub token": `${"gh"}p_${long(36)}`,
  "a Stripe key": ["sk", "live", long(24)].join("_"),
  "a Resend key": ["re", long(8), long(24)].join("_"),
  "a key for an AI service": ["sk", "ant", long(40)].join("-"),
  "an Amazon access key": `${"AK"}IA${"ABCD1234".repeat(2)}`,
  "a private key": `-----BEGIN ${"PRIVATE"} KEY-----\n${long(64)}`,
  "a database address with its password": `postgres${"ql"}://postgres:${long(12)}@db.example.com:5432/postgres`,
};

describe("the secrets check", () => {
  it.each(Object.entries(KEYS))("finds %s and never prints it", async (kind, key) => {
    const failures = await findSecrets(
      appOf({ "src/lib/pay.ts": `// one\nconst key = "${key}";` }),
    );
    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatchObject({
      rule: "secret-never-in-code",
      where: { path: "src/lib/pay.ts", line: 2 },
    });
    expect(failures[0]?.what).toContain(kind);
    const secretPart = key.slice(-10);
    expect(JSON.stringify(failures)).not.toContain(secretPart);
  });

  it("lets through what only looks like one", () => {
    for (const text of [
      `const key = process.env.${"SUPABASE"}_SECRET_KEY`,
      "sb_publishable_ is the start of the public key; sb_secret_ is the other",
      "postgresql://<user>:<password>@<host>/postgres",
      "postgresql://$" + "{user}:$" + "{password}@localhost/postgres",
      "a skeleton-loader-with-a-very-long-class-name-that-goes-on-and-on",
      "-----BEGIN PRIVATE KEY----- starts such a file",
      `integrity sha512-${long(60)}`,
    ]) {
      expect(keysIn(text), text).toEqual([]);
    }
  });

  it("fails on a settings file Git keeps, and not on one it ignores or on the example", async () => {
    const files = { ".env": "A=1", ".env.example": "A=", "web/.env.local": "A=1" };
    const failures = await findSecrets(
      appOf(files, { tracked: new Set([".env.example", "web/.env.local"]) }),
    );
    expect(failures.map(({ where }) => where.path)).toEqual(["web/.env.local"]);
    expect(failures[0]?.fix).toContain("git rm --cached web/.env.local");
  });

  it("fails on a secret under a public name, and not on the publishable key or in a guide", async () => {
    const failures = await findSecrets(
      appOf({
        ".env.example": "# names\nNEXT_PUBLIC_STRIPE_SECRET=",
        "src/lib/env.ts": "process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;",
        "src/lib/a.ts": "// never NEXT_PUBLIC_API_TOKEN",
        "docs/conventions.md": "Never `NEXT_PUBLIC_SECRET_KEY`.",
      }),
    );
    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatchObject({
      rule: "secret-public-prefix",
      where: { path: ".env.example", line: 2 },
      fix: expect.stringContaining("Rename it to STRIPE_SECRET"),
    });
  });

  it("with --staged looks only at what is about to be committed", async () => {
    const files = { "a.ts": keyShaped(), "b.ts": keyShaped() };
    const staged = await findSecrets(appOf(files, { staged: true, changed: ["b.ts"] }));
    expect(staged.map(({ where }) => where.path)).toEqual(["b.ts"]);
    const named = await findSecrets(appOf(files, { only: new Set(["a.ts"]) }));
    expect(named.map(({ where }) => where.path)).toEqual(["a.ts"]);
  });
});
