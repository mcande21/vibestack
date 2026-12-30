import { describe, expect, it } from "vitest";
import { findGeneratedFaults } from "../../src/checks/generated.js";
import { templateApp } from "./template.js";

describe("the generated check", () => {
  it("fails a built file that was edited by hand, and says where the edit belongs", async () => {
    const app = templateApp({
      "docs/conventions.md": "# Mine\n",
      "src/app/globals.css": (text) => text.replace(/--background: [^;]+;/, "--background: red;"),
    });
    const failures = await findGeneratedFaults(app);
    expect(failures.map(({ where }) => where.path)).toEqual([
      "docs/conventions.md",
      "src/app/globals.css",
    ]);
    expect(failures[0]?.fix).toContain("plumbwell conventions build");
    expect(failures[1]?.fix).toContain("plumbwell design build");
  });

  it("is left alone when the files asked about have nothing to do with it", async () => {
    const app = templateApp({ "docs/conventions.md": "# Mine\n" });
    expect(await findGeneratedFaults({ ...app, only: new Set(["src/lib/env.ts"]) })).toEqual([]);
  });
});
