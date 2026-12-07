import { describe, expect, it } from "vitest";
import {
  FILES_WITH_THE_NAME,
  isLeftOut,
  ownName,
  projectFile,
  storedName,
  withAppName,
} from "../src/template.js";

const name = { folder: "corner-shop", shown: "Corner Shop" };

describe("isLeftOut", () => {
  it.each(["node_modules", ".next", ".git", ".vercel", "next-env.d.ts", "tsconfig.tsbuildinfo"])(
    "leaves out %s",
    (entry) => {
      expect(isLeftOut(entry)).toBe(true);
    },
  );

  it("leaves out every settings file but the example", () => {
    expect(isLeftOut(".env")).toBe(true);
    expect(isLeftOut(".env.local")).toBe(true);
    expect(isLeftOut(".env.example")).toBe(false);
  });

  it.each([".gitignore", ".gitkeep", "src", "package.json", "environment.ts"])(
    "keeps %s",
    (entry) => {
      expect(isLeftOut(entry)).toBe(false);
    },
  );
});

describe("stored names", () => {
  it.each([".gitignore", ".npmrc", "package.json", "package-lock.json"])(
    "stores %s under a name npm will pack, and gives it back",
    (entry) => {
      const stored = storedName(entry);
      expect(stored).not.toBe(entry);
      expect(stored.startsWith(".")).toBe(false);
      expect(ownName(stored)).toBe(entry);
    },
  );

  it("leaves other names alone", () => {
    expect(storedName("page.tsx")).toBe("page.tsx");
    expect(ownName(".gitkeep")).toBe(".gitkeep");
  });

  it("refuses a template file that already has the prefix", () => {
    expect(() => storedName("_stored_thing")).toThrow();
  });
});

describe("withAppName", () => {
  it("puts the folder name in package.json and keeps the rest", () => {
    const text = `${JSON.stringify({ name: "my-app", version: "0.1.0", scripts: { dev: "next dev" } }, null, 2)}\n`;
    expect(withAppName("package.json", text, name)).toBe(text.replace("my-app", "corner-shop"));
  });

  it("puts the folder name in both places of the lock file", () => {
    const lock = {
      name: "my-app",
      lockfileVersion: 3,
      packages: { "": { name: "my-app" }, "node_modules/next": { version: "16.5.0" } },
    };
    const written = JSON.parse(withAppName("package-lock.json", JSON.stringify(lock), name));
    expect(written).toEqual({
      ...lock,
      name: "corner-shop",
      packages: { ...lock.packages, "": { name: "corner-shop" } },
    });
  });

  it("puts the shown name in the app's settings file and nowhere else in it", () => {
    const text =
      '// A comment.\nexport const APP_NAME = "My App";\nexport const APP_DESCRIPTION = "A new app.";\n';
    expect(withAppName("src/lib/app-config.ts", text, name)).toBe(
      '// A comment.\nexport const APP_NAME = "Corner Shop";\nexport const APP_DESCRIPTION = "A new app.";\n',
    );
  });

  it("writes a name with quotes, a backslash or a dollar sign as valid code", () => {
    const tricky = { folder: "x", shown: 'Bob\'s "Best" $& \\ Shop' };
    const written = withAppName(
      "src/lib/app-config.ts",
      'export const APP_NAME = "My App";\n',
      tricky,
    );
    expect(written).toBe(`export const APP_NAME = ${JSON.stringify(tricky.shown)};\n`);
  });

  it("puts the shown name in the first heading of the README only", () => {
    expect(withAppName("README.md", "# My App\n\nText.\n\n# Later\n", name)).toBe(
      "# Corner Shop\n\nText.\n\n# Later\n",
    );
  });

  it("throws when the template has lost the place for the name", () => {
    expect(() => withAppName("src/lib/app-config.ts", "export const NAME = 1;\n", name)).toThrow();
    expect(() => withAppName("README.md", "No heading.\n", name)).toThrow();
    expect(() => withAppName("package.json", "[]", name)).toThrow();
    expect(() => withAppName("src/app/page.tsx", "", name)).toThrow();
  });

  it("knows a way to write the name into every file it lists", () => {
    expect(FILES_WITH_THE_NAME).toEqual([
      "package.json",
      "package-lock.json",
      "src/lib/app-config.ts",
      "README.md",
    ]);
  });
});

describe("projectFile", () => {
  it("holds the template version and nothing else", () => {
    expect(JSON.parse(projectFile("1.2.3"))).toEqual({ template_version: "1.2.3" });
  });
});
