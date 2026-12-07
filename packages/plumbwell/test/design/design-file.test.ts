import { describe, expect, it } from "vitest";
import { describeProblems, parseDesignFile } from "../../src/design/design-file.js";
import { lineOf, NEUTRAL_FILE, withLine } from "./fixtures.js";

function problemsOf(text: string) {
  const parsed = parseDesignFile(text);
  if (parsed.ok) throw new Error("The file was read without a fault.");
  return parsed.problems;
}

function tokensOf(text: string) {
  const parsed = parseDesignFile(text);
  if (!parsed.ok) throw new Error(describeProblems("DESIGN.md", parsed.problems));
  return parsed.tokens;
}

describe("reading DESIGN.md", () => {
  it("reads the colours, type, radius and spacing, with sizes ready for the stylesheet", () => {
    const tokens = tokensOf(NEUTRAL_FILE);
    expect(tokens.name).toBe("My App");
    expect(tokens.colours.primary).toBe("#171717");
    expect(tokens.colours["on-muted"]).toBe("#6b6b6b");
    expect(tokens.darkColours).toEqual({});
    expect(tokens.type.heading).toEqual({ family: "Geist", weight: 600, tracking: "-0.01em" });
    expect(tokens.type.body).toEqual({ family: "Geist", size: "1rem", leading: "1.5" });
    expect(tokens.type.mono.family).toBe("Geist Mono");
    expect(tokens.radius).toBe("0.625rem");
    expect(tokens.spacingUnit).toBe("0.25rem");
  });

  it("reads tokens from fenced yaml blocks as well as the top of the file", () => {
    const [, top = "", prose = ""] = NEUTRAL_FILE.split("---\n");
    const colours = top.slice(top.indexOf("colors:"), top.indexOf("typography:"));
    const rest = top.replace(colours, "");
    const moved = `---\n${rest}---\n${prose}\n\`\`\`yaml\n${colours}\`\`\`\n`;
    expect(tokensOf(moved).colours.primary).toBe("#171717");
  });

  it("follows a reference to another token", () => {
    const text = withLine(NEUTRAL_FILE, /^ {2}ring:/, '  ring: "{colors.primary}"');
    expect(tokensOf(text).colours.ring).toBe("#171717");
  });

  it("reads dark colours the file states itself", () => {
    const text = withLine(
      NEUTRAL_FILE,
      /^ {2}ring:/,
      '  ring: "#a1a1a1"\n  dark:\n    primary: "#8AB4F8"',
    );
    expect(tokensOf(text).darkColours).toEqual({ primary: "#8ab4f8" });
  });

  it("uses the usual value for a type detail the file leaves out", () => {
    const text = NEUTRAL_FILE.split("\n")
      .filter((line) => !/fontWeight|letterSpacing|fontSize|lineHeight/.test(line))
      .join("\n");
    const { type } = tokensOf(text);
    expect(type.heading).toEqual({ family: "Geist", weight: 600, tracking: "0em" });
    expect(type.body).toEqual({ family: "Geist", size: "1rem", leading: "1.5" });
  });
});

describe("a DESIGN.md that cannot be used", () => {
  it("names a token with no value, and its line", () => {
    const text = withLine(NEUTRAL_FILE, /^ {2}primary:/, "  primary:");
    const [problem] = problemsOf(text);
    expect(problem).toMatchObject({ token: "colors.primary", line: lineOf(text, /^ {2}primary:/) });
    expect(describeProblems("DESIGN.md", problemsOf(text))).toBe(
      `DESIGN.md, line ${lineOf(text, /^ {2}primary:/)}: the token "colors.primary" has no value. Correct it and run "plumbwell design build" again.`,
    );
  });

  it("names a token that is missing", () => {
    const text = NEUTRAL_FILE.split("\n")
      .filter((line) => !/^ {2}border:/.test(line))
      .join("\n");
    expect(problemsOf(text)).toEqual([
      expect.objectContaining({ token: "colors.border", line: lineOf(text, /^colors:/) }),
    ]);
  });

  it("refuses a colour that is not written as a hex code, and one written without quotes", () => {
    const named = withLine(NEUTRAL_FILE, /^ {2}primary:/, "  primary: blue");
    expect(problemsOf(named)[0]?.say).toContain("six letters or digits");
    const bare = withLine(NEUTRAL_FILE, /^ {2}primary:/, "  primary: #171717");
    expect(problemsOf(bare)[0]).toMatchObject({ token: "colors.primary" });
  });

  it("refuses a font name, a size or a weight that could not be written safely", () => {
    const font = withLine(
      NEUTRAL_FILE,
      /^ {4}fontFamily: Geist$/,
      '    fontFamily: "Geist; } body { display: none"',
    );
    expect(problemsOf(font)[0]?.token).toBe("typography.heading.fontFamily");
    const size = withLine(NEUTRAL_FILE, /^ {2}lg:/, "  lg: big");
    expect(problemsOf(size)[0]?.token).toBe("rounded.lg");
    const weight = withLine(NEUTRAL_FILE, /fontWeight/, "    fontWeight: heavy");
    expect(problemsOf(weight)[0]?.token).toBe("typography.heading.fontWeight");
  });

  it("reports a reference to nothing, a line it cannot read, a tab and a repeated name", () => {
    const reference = withLine(NEUTRAL_FILE, /^ {2}ring:/, '  ring: "{colors.nowhere}"');
    expect(problemsOf(reference)[0]?.say).toContain("not in the file");
    const list = withLine(NEUTRAL_FILE, /^ {2}ring:/, "  ring: [1, 2]");
    expect(problemsOf(list)[0]?.token).toBe("colors.ring");
    const loose = withLine(NEUTRAL_FILE, /^ {2}ring:/, "  just some words");
    expect(problemsOf(loose)[0]?.line).toBe(lineOf(loose, /just some words/));
    const tab = withLine(NEUTRAL_FILE, /^ {2}ring:/, '\tring: "#a1a1a1"');
    expect(problemsOf(tab)[0]?.say).toContain("tab");
    const twice = withLine(NEUTRAL_FILE, /^ {2}ring:/, '  ring: "#a1a1a1"\n  ring: "#a1a1a1"');
    expect(problemsOf(twice)[0]?.say).toContain("twice");
  });

  it("reports a file with no tokens at all", () => {
    expect(problemsOf("# My App\n\nJust words.\n")[0]?.line).toBe(1);
  });

  it("counts the faults after the first", () => {
    const text = withLine(
      withLine(NEUTRAL_FILE, /^ {2}primary:/, "  primary:"),
      /^ {2}ring:/,
      "  ring:",
    );
    expect(describeProblems("DESIGN.md", problemsOf(text))).toContain(
      "(1 more fault after this one)",
    );
  });
});
