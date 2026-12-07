import { describe, expect, it } from "vitest";
import {
  contrastOfHex,
  hexOfOklch,
  mustParse,
  normaliseHex,
  over,
  parseHex,
  readableOn,
  TEXT_CONTRAST,
  toHex,
  toOklch,
  withLightness,
} from "../../src/design/colour.js";

describe("reading a colour", () => {
  it("reads six digits and three, in either case", () => {
    expect(normaliseHex("#2563EB")).toBe("#2563eb");
    expect(normaliseHex("#fa0")).toBe("#ffaa00");
  });

  it("refuses anything else", () => {
    for (const text of ["blue", "#12345", "2563eb", "#gggggg", "rgb(0 0 0)", ""]) {
      expect(parseHex(text)).toBeUndefined();
    }
  });
});

describe("contrast", () => {
  it("is 21 for black on white and 1 for a colour on itself", () => {
    expect(contrastOfHex("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastOfHex("#777777", "#777777")).toBe(1);
  });

  it("does not depend on which colour is given first", () => {
    expect(contrastOfHex("#ffffff", "#767676")).toBe(contrastOfHex("#767676", "#ffffff"));
    expect(contrastOfHex("#767676", "#ffffff")).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    expect(contrastOfHex("#777777", "#ffffff")).toBeLessThan(TEXT_CONTRAST);
  });

  it("finds the stock red on its own tint too faint, as the research measured (4.0 to 1)", () => {
    const red = mustParse("#e7000b");
    const tint = toHex(over(red, mustParse("#ffffff"), 0.1));
    expect(contrastOfHex("#e7000b", tint)).toBeGreaterThan(3.9);
    expect(contrastOfHex("#e7000b", tint)).toBeLessThan(4.1);
  });
});

describe("lightness and hue", () => {
  it("goes to OKLCH and back without moving the colour", () => {
    for (const hex of ["#2563eb", "#16a34a", "#eab308", "#171717", "#ffffff", "#000000"]) {
      const { l, c, h } = toOklch(mustParse(hex));
      expect(hexOfOklch(l, c, h)).toBe(hex);
    }
  });

  it("keeps the hue when the lightness changes", () => {
    const before = toOklch(mustParse("#2563eb"));
    const after = toOklch(mustParse(withLightness("#2563eb", 0.75)));
    expect(after.l).toBeCloseTo(0.75, 1);
    expect(Math.abs(after.h - before.h)).toBeLessThan(3);
  });

  it("gives a colour a screen can show when the one asked for is too strong", () => {
    expect(hexOfOklch(0.95, 0.4, 140)).toMatch(/^#[0-9a-f]{6}$/);
    expect(toOklch(mustParse(hexOfOklch(0.95, 0.4, 140))).l).toBeCloseTo(0.95, 1);
  });
});

describe("making text readable", () => {
  it("leaves a colour that can already be read", () => {
    expect(readableOn("#171717", () => mustParse("#ffffff"))).toBe("#171717");
  });

  it("darkens text on a light background and lightens it on a dark one", () => {
    const onLight = readableOn("#eab308", () => mustParse("#ffffff"));
    expect(contrastOfHex(onLight, "#ffffff")).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    const onDark = readableOn("#1e3a8a", () => mustParse("#0a0a0a"));
    expect(contrastOfHex(onDark, "#0a0a0a")).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });
});
