import { describe, expect, it } from "vitest";
import {
  contrast,
  contrastOfHex,
  mustParse,
  over,
  TEXT_CONTRAST,
} from "../../src/design/colour.js";
import { type Colours, type DesignTokens, parseDesignFile } from "../../src/design/design-file.js";
import { coloursFrom, NAMED_COLOURS, NEUTRAL_COLOURS } from "../../src/design/look.js";
import {
  DESTRUCTIVE_TINT,
  deriveDark,
  fontStack,
  hasThemeMarkers,
  isThemeCurrent,
  renderThemeBlock,
  replaceThemeBlock,
  TEXT_PAIRS,
  themeOf,
} from "../../src/design/theme.js";
import { NEUTRAL_FILE, STYLESHEET_TEXT, withLine } from "./fixtures.js";

function tokensOf(text: string): DesignTokens {
  const parsed = parseDesignFile(text);
  if (!parsed.ok) throw new Error("The fixture cannot be read.");
  return parsed.tokens;
}

/** Every text pair that falls short, as "text/behind". */
function faintPairs(colours: Colours, tint: number): string[] {
  const faint = TEXT_PAIRS.filter(
    ([text, behind]) => contrastOfHex(colours[text], colours[behind]) < TEXT_CONTRAST,
  ).map(([text, behind]) => `${text}/${behind}`);
  for (const under of ["background", "surface"] as const) {
    const red = mustParse(colours.destructive);
    if (contrast(red, over(red, mustParse(colours[under]), tint)) < TEXT_CONTRAST) {
      faint.push(`destructive/${under}`);
    }
  }
  return faint;
}

describe("the dark theme", () => {
  it("turns the neutral look over: a dark page, pale text, a pale primary", () => {
    const dark = deriveDark(NEUTRAL_COLOURS);
    expect(dark.background).toBe("#0a0a0a");
    expect(dark["on-background"]).toBe("#fafafa");
    expect(dark.primary).toBe("#e5e5e5");
    expect(dark["on-primary"]).toBe("#171717");
  });

  it("keeps a colour the file states for dark", () => {
    expect(deriveDark(NEUTRAL_COLOURS, { primary: "#8ab4f8" }).primary).toBe("#8ab4f8");
  });

  it("meets contrast for every text pair, light and dark, in the neutral look and for every named colour", () => {
    const looks = [NEUTRAL_COLOURS, ...Object.values(NAMED_COLOURS).map(coloursFrom)];
    for (const light of looks) {
      expect(faintPairs(light, DESTRUCTIVE_TINT.light)).toEqual([]);
      expect(faintPairs(deriveDark(light), DESTRUCTIVE_TINT.dark)).toEqual([]);
    }
  });
});

describe("the theme", () => {
  it("has a value for every colour in both themes", () => {
    const theme = themeOf(tokensOf(NEUTRAL_FILE));
    const lightNames = theme.light.map(([name]) => name);
    for (const [name, value] of theme.dark) {
      expect(lightNames).toContain(name);
      expect(value).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(theme.dark.length).toBe(
      theme.light.filter(([, value]) => /^#[0-9a-f]{6}$/.test(value)).length,
    );
  });

  it("carries a changed colour into both themes", () => {
    const before = themeOf(tokensOf(NEUTRAL_FILE));
    const after = themeOf(
      tokensOf(withLine(NEUTRAL_FILE, /^ {2}primary:/, '  primary: "#2563eb"')),
    );
    const primary = (variables: [string, string][]) =>
      variables.find(([name]) => name === "primary")?.[1];
    expect(primary(after.light)).toBe("#2563eb");
    expect(primary(after.dark)).not.toBe(primary(before.dark));
    expect(contrastOfHex(primary(after.dark) ?? "", "#0a0a0a")).toBeGreaterThanOrEqual(
      TEXT_CONTRAST,
    );
  });

  it("names a font by the variable the layout gives it, then by its own name", () => {
    expect(fontStack("Source Serif 4", "text")).toBe(
      'var(--font-source-serif-4, "Source Serif 4"), ui-sans-serif, system-ui, sans-serif',
    );
    expect(fontStack("Geist Mono", "code")).toContain("monospace");
  });
});

describe("the marked part of the stylesheet", () => {
  const tokens = tokensOf(NEUTRAL_FILE);
  const block = renderThemeBlock(tokens);

  it("is replaced, and nothing outside it changes", () => {
    const next = replaceThemeBlock(STYLESHEET_TEXT, block) ?? "";
    expect(next).toContain("--primary: #171717;");
    expect(next).not.toContain("#123456");
    const [above] = STYLESHEET_TEXT.split("/* plumbwell:theme:start");
    const below = STYLESHEET_TEXT.split("plumbwell:theme:end */")[1];
    expect(next.startsWith(above ?? "?")).toBe(true);
    expect(next.endsWith(below ?? "?")).toBe(true);
    expect(next.replace(block, "")).toBe(`${above}${below}`);
  });

  it("gives the same text when built twice", () => {
    const once = replaceThemeBlock(STYLESHEET_TEXT, block) ?? "";
    expect(replaceThemeBlock(once, block)).toBe(once);
    expect(isThemeCurrent(once, tokens)).toBe(true);
  });

  it("is found stale after DESIGN.md changes, and after an edit by hand", () => {
    const built = replaceThemeBlock(STYLESHEET_TEXT, block) ?? "";
    const changed = tokensOf(withLine(NEUTRAL_FILE, /^ {2}primary:/, '  primary: "#2563eb"'));
    expect(isThemeCurrent(built, changed)).toBe(false);
    expect(
      isThemeCurrent(built.replace("--primary: #171717;", "--primary: #000000;"), tokens),
    ).toBe(false);
  });

  it("keeps the line endings the file has", () => {
    const windows = STYLESHEET_TEXT.replaceAll("\n", "\r\n");
    const next = replaceThemeBlock(windows, block) ?? "";
    expect(next.replaceAll("\r\n", "")).not.toContain("\n");
    expect(replaceThemeBlock(next, block)).toBe(next);
  });

  it("is not found when a marker is missing, repeated or out of order", () => {
    expect(hasThemeMarkers(STYLESHEET_TEXT)).toBe(true);
    expect(replaceThemeBlock(":root {}\n", block)).toBeUndefined();
    expect(hasThemeMarkers(STYLESHEET_TEXT.replace("plumbwell:theme:end", "the end"))).toBe(false);
    expect(hasThemeMarkers(`${STYLESHEET_TEXT}/* plumbwell:theme:start */\n`)).toBe(false);
    expect(hasThemeMarkers("/* plumbwell:theme:end */\n/* plumbwell:theme:start */\n")).toBe(false);
  });
});
