import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { run } from "../../src/cli.js";
import type { Command } from "../../src/commands/registry.js";
import { contrastOfHex, TEXT_CONTRAST } from "../../src/design/colour.js";
import { parseDesignFile } from "../../src/design/design-file.js";
import {
  coloursFrom,
  lookFrom,
  readColour,
  renderDesignFile,
  TONES,
} from "../../src/design/look.js";
import { QUESTIONS } from "../../src/design/questions.js";
import { DESIGN_FILE, isNeutralLook, runBuild, runInit, STYLESHEET } from "../../src/design/run.js";
import { isThemeCurrent } from "../../src/design/theme.js";
import { capture } from "../helpers.js";
import { memoryFiles, NEUTRAL_FILE, STYLESHEET_TEXT, withLine } from "./fixtures.js";

const io = () => capture().io;

describe("design build", () => {
  it("writes the theme and says so; a second run changes nothing", async () => {
    const app = memoryFiles({ [DESIGN_FILE]: NEUTRAL_FILE, [STYLESHEET]: STYLESHEET_TEXT });
    expect(await runBuild([], io(), app.files)).toMatchObject({ status: "ok", changed: true });
    expect(app.held.get(STYLESHEET)).toContain("--primary: #171717;");
    expect(app.held.get(STYLESHEET)).toContain(".mine-above { color: red; }");
    expect(await runBuild([], io(), app.files)).toMatchObject({ status: "ok", changed: false });
    expect(app.written).toEqual([STYLESHEET]);
  });

  it("with --check finds a stale stylesheet, changes nothing and says what to run", async () => {
    const app = memoryFiles({ [DESIGN_FILE]: NEUTRAL_FILE, [STYLESHEET]: STYLESHEET_TEXT });
    const result = await runBuild(["--check"], io(), app.files);
    expect(result).toMatchObject({ status: "failed", code: "design_theme_stale" });
    expect(result.say).toContain('Run "plumbwell design build"');
    expect(app.written).toEqual([]);
    await runBuild([], io(), app.files);
    expect(await runBuild(["--check"], io(), app.files)).toMatchObject({ status: "ok" });
  });

  it("fails without touching the stylesheet when DESIGN.md is missing or cannot be read", async () => {
    const none = memoryFiles({ [STYLESHEET]: STYLESHEET_TEXT });
    expect(await runBuild([], io(), none.files)).toMatchObject({ code: "design_file_missing" });
    const broken = withLine(NEUTRAL_FILE, /^ {2}primary:/, "  primary:");
    const app = memoryFiles({ [DESIGN_FILE]: broken, [STYLESHEET]: STYLESHEET_TEXT });
    const result = await runBuild([], io(), app.files);
    expect(result).toMatchObject({ status: "failed", code: "design_file_invalid" });
    expect(result.say).toMatch(/line \d+: the token "colors.primary" has no value/);
    expect(app.written).toEqual([]);
  });

  it("fails when the stylesheet is missing or has no marked part", async () => {
    const none = memoryFiles({ [DESIGN_FILE]: NEUTRAL_FILE });
    expect(await runBuild([], io(), none.files)).toMatchObject({
      code: "design_stylesheet_invalid",
    });
    const bare = memoryFiles({ [DESIGN_FILE]: NEUTRAL_FILE, [STYLESHEET]: ":root {}\n" });
    expect(await runBuild([], io(), bare.files)).toMatchObject({
      code: "design_stylesheet_invalid",
    });
    expect(bare.written).toEqual([]);
  });

  it("refuses an option it does not take", async () => {
    const app = memoryFiles({ [DESIGN_FILE]: NEUTRAL_FILE, [STYLESHEET]: STYLESHEET_TEXT });
    expect(await runBuild(["--force"], io(), app.files)).toMatchObject({ code: "unknown_option" });
  });

  it("prints one JSON document and exits 1 through the frame", async () => {
    const app = memoryFiles({ [STYLESHEET]: STYLESHEET_TEXT });
    const command: Command = {
      name: "design build",
      summary: "",
      flags: [],
      run: (args, i) => runBuild(args, i, app.files),
    };
    const { io: captured, out } = capture();
    expect(await run(["design", "build", "--json"], captured, [command])).toBe(1);
    expect(out).toHaveLength(1);
    expect(JSON.parse(out[0] ?? "")).toMatchObject({
      status: "failed",
      code: "design_file_missing",
    });
  });
});

describe("answers", () => {
  it("reads a colour as a word or a code, and nothing else", () => {
    expect(readColour(" Blue ")).toBe("#2563eb");
    expect(readColour("16A34A")).toBe("#16a34a");
    expect(readColour("#fa0")).toBe("#ffaa00");
    expect(readColour("sunset")).toBeUndefined();
  });

  it("darkens a colour too pale to read as text, keeping the one asked for on record", () => {
    const look = lookFrom({ colour: "#eab308" });
    expect(contrastOfHex(look.colours.primary, "#ffffff")).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    expect(look.colourAsked).toBe("#eab308");
    expect(lookFrom({ colour: "#2563eb" }).colourAsked).toBeUndefined();
    expect(coloursFrom("#2563eb").primary).toBe("#2563eb");
  });

  it("uses the neutral value for each missing answer", () => {
    const look = lookFrom({ tone: "Friendly" });
    expect(look.tone).toBe(TONES.friendly);
    expect(look.colours.primary).toBe("#171717");
    expect(look.name).toBe("My App");
  });

  it("writes a file the build can read, for every tone and with awkward words", () => {
    for (const tone of [...Object.keys(TONES), 'like a quiet library: calm, #1 & "exact"']) {
      const text = renderDesignFile(
        lookFrom({
          name: 'Tom\'s "Gym": the app',
          audience: "people who climb\nand those who don't",
          tone,
          colour: "#16a34a",
        }),
      );
      const parsed = parseDesignFile(text);
      expect(parsed.ok).toBe(true);
      if (parsed.ok) expect(parsed.tokens.name).toBe('Tom\'s "Gym": the app');
    }
  });

  it("has a question for each answer, each ending as a question", () => {
    expect(QUESTIONS.map((question) => question.id)).toEqual([
      "name",
      "audience",
      "tone",
      "colour",
    ]);
    for (const question of QUESTIONS) expect(question.ask.endsWith("?")).toBe(true);
  });
});

describe("design init", () => {
  const fresh = () => memoryFiles({ [STYLESHEET]: STYLESHEET_TEXT });

  it("writes the look that follows from four answers, and builds the theme", async () => {
    const app = fresh();
    const result = await runInit(
      [
        "--name",
        "Trailhead",
        "--audience",
        "people who run a climbing gym",
        "--tone",
        "serious",
        "--colour",
        "blue",
      ],
      io(),
      app.files,
    );
    expect(result).toMatchObject({
      status: "ok",
      written: true,
      look: "chosen",
      tone: "serious",
      colour: "#2563eb",
      name: "Trailhead",
    });
    const file = app.held.get(DESIGN_FILE) ?? "";
    expect(file).toContain('name: "Trailhead"');
    expect(file).toContain("fontFamily: Source Serif 4");
    expect(file).toContain("people who run a climbing gym");
    const parsed = parseDesignFile(file);
    expect(parsed.ok && isThemeCurrent(app.held.get(STYLESHEET) ?? "", parsed.tokens)).toBe(true);
    expect(app.held.get(STYLESHEET)).toContain("--primary: #2563eb;");
  });

  it("writes the neutral look with no answers and no terminal, without asking", async () => {
    const app = fresh();
    const result = await runInit([], io(), app.files);
    expect(result).toMatchObject({ status: "ok", written: true, look: "neutral", tone: null });
    expect(app.held.get(DESIGN_FILE)).toBe(NEUTRAL_FILE);
  });

  it("asks the missing questions when there is a terminal, and an empty answer skips one", async () => {
    const app = fresh();
    const asked: string[] = [];
    const replies = ["", "bold", "sunset", "teal"];
    const terminal = {
      ...capture({}, true).io,
      ask: async (question: string) => {
        asked.push(question);
        return replies.shift() ?? "";
      },
    };
    const result = await runInit(["--name", "Trailhead"], terminal, app.files);
    expect(asked).toHaveLength(4);
    expect(asked[0]).toContain("Who is it for?");
    expect(result).toMatchObject({ status: "ok", tone: "bold", look: "chosen", name: "Trailhead" });
  });

  it("keeps a tone in its own words in the prose and leaves the tokens plain", async () => {
    const app = fresh();
    const result = await runInit(["--tone", "like a quiet library"], io(), app.files);
    expect(result).toMatchObject({ status: "ok", tone: null });
    expect(app.held.get(DESIGN_FILE)).toContain('"like a quiet library"');
    expect(isNeutralLook(app.held.get(DESIGN_FILE) ?? "")).toBe(true);
  });

  it("refuses a colour that is not one, in one plain sentence, and writes nothing", async () => {
    const app = fresh();
    const result = await runInit(["--colour", "sunset"], io(), app.files);
    expect(result).toMatchObject({ status: "failed", code: "design_answer_invalid" });
    expect(result.say).toContain("such as #2563eb");
    expect(app.written).toEqual([]);
  });

  it("replaces a file that still holds the neutral look, keeping its name", async () => {
    const named = withLine(NEUTRAL_FILE, /^name:/, 'name: "Trailhead"');
    const app = memoryFiles({ [DESIGN_FILE]: named, [STYLESHEET]: STYLESHEET_TEXT });
    const result = await runInit(["--colour", "green"], io(), app.files);
    expect(result).toMatchObject({ status: "ok", written: true, name: "Trailhead" });
  });

  it("does not change a look already chosen without --yes, and says how to replace it", async () => {
    const chosen = renderDesignFile(lookFrom({ colour: "#2563eb" }));
    const app = memoryFiles({ [DESIGN_FILE]: chosen, [STYLESHEET]: STYLESHEET_TEXT });
    const refused = await runInit(["--colour", "green"], io(), app.files);
    expect(refused).toMatchObject({ status: "failed", code: "design_file_exists" });
    expect(refused.say).toContain("--yes");
    const left = await runInit([], io(), app.files);
    expect(left).toMatchObject({ status: "ok", written: false });
    expect(left.say).toContain("--yes");
    expect(app.written).toEqual([]);
    expect(await runInit(["--colour", "green", "--yes"], io(), app.files)).toMatchObject({
      status: "ok",
      written: true,
    });
    expect(app.held.get(DESIGN_FILE)).not.toBe(chosen);
  });

  it("treats a file it cannot read as someone's own, and leaves it without --yes", async () => {
    const app = memoryFiles({
      [DESIGN_FILE]: "# Our look\n\nWarm and plain.\n",
      [STYLESHEET]: STYLESHEET_TEXT,
    });
    expect(await runInit(["--tone", "calm"], io(), app.files)).toMatchObject({
      code: "design_file_exists",
    });
    expect(app.written).toEqual([]);
  });
});

describe("the template", () => {
  // The template's two files are made by these commands; this is the check that they are in step.
  const template = new URL("../../../../templates/default/", import.meta.url);

  it("carries the neutral DESIGN.md and a theme built from it", async () => {
    const design = await readFile(new URL(DESIGN_FILE, template), "utf8");
    const stylesheet = await readFile(new URL(STYLESHEET, template), "utf8");
    expect(design).toBe(NEUTRAL_FILE);
    const parsed = parseDesignFile(design);
    expect(parsed.ok && isThemeCurrent(stylesheet, parsed.tokens)).toBe(true);
  });
});
