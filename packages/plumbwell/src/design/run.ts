// What the two design commands do, given the app's files and the Io. The files are handed
// in, so a test can stand in for them; `commands.ts` hands in the real ones.
import { parseArgs } from "node:util";
import type { Io } from "../io.js";
import { failed, ok, type Result } from "../result.js";
import { type DesignTokens, describeProblems, parseDesignFile } from "./design-file.js";
import {
  type Answers,
  lookFrom,
  NEUTRAL_NAME,
  NEUTRAL_TONE,
  readColour,
  renderDesignFile,
  TONES,
} from "./look.js";
import { COLOUR_HELP, QUESTIONS, QUESTIONS_INTRO } from "./questions.js";
import {
  hasThemeMarkers,
  renderThemeBlock,
  replaceThemeBlock,
  THEME_END,
  THEME_START,
} from "./theme.js";

export const DESIGN_FILE = "DESIGN.md";
export const STYLESHEET = "src/app/globals.css";

/** The app's files, by their path from the app's root. */
export interface AppFiles {
  /** The file's text, or nothing when it is not there. */
  read(path: string): Promise<string | undefined>;
  write(path: string, text: string): Promise<void>;
}

const LONGEST_NAME = 80;
const LONGEST_AUDIENCE = 200;

function unknownOption(command: string, err: unknown): Result {
  const detail =
    err instanceof Error ? err.message.split(". ")[0] : "It was given an option it does not take";
  return failed(
    "unknown_option",
    `${detail}. Run "plumbwell ${command} --help" to see what it takes.`,
  );
}

/** `plumbwell design build`: writes the theme from DESIGN.md, or with `--check` only compares. */
export async function runBuild(args: string[], io: Io, files: AppFiles): Promise<Result> {
  let check: boolean;
  try {
    const parsed = parseArgs({
      args,
      options: { check: { type: "boolean" } },
      allowPositionals: false,
    });
    check = parsed.values.check === true;
  } catch (err) {
    return unknownOption("design build", err);
  }

  const text = await files.read(DESIGN_FILE);
  if (text === undefined) {
    return failed(
      "design_file_missing",
      `There is no ${DESIGN_FILE} in this folder. Run "plumbwell design init" to write one.`,
    );
  }
  const parsed = parseDesignFile(text);
  if (!parsed.ok)
    return failed("design_file_invalid", describeProblems(DESIGN_FILE, parsed.problems));
  return buildTheme(parsed.tokens, check, io, files);
}

async function buildTheme(
  tokens: DesignTokens,
  check: boolean,
  io: Io,
  files: AppFiles,
): Promise<Result> {
  const stylesheet = await files.read(STYLESHEET);
  if (stylesheet === undefined || !hasThemeMarkers(stylesheet)) {
    return failed(
      "design_stylesheet_invalid",
      stylesheet === undefined
        ? `There is no ${STYLESHEET} to write the theme into. Run this from the app's own folder.`
        : `${STYLESHEET} has no marked place for the theme. Put the comments "/* ${THEME_START} */" and "/* ${THEME_END} */" where its ":root" and ".dark" rules are, each once, and run "plumbwell design build" again.`,
    );
  }
  const next = replaceThemeBlock(stylesheet, renderThemeBlock(tokens)) ?? stylesheet;
  const details = { design_file: DESIGN_FILE, stylesheet: STYLESHEET };
  if (next === stylesheet) {
    return ok({
      say: `The theme in ${STYLESHEET} already matches ${DESIGN_FILE}.`,
      changed: false,
      ...details,
    });
  }
  if (check) {
    return failed(
      "design_theme_stale",
      `The theme in ${STYLESHEET} does not match ${DESIGN_FILE}. Run "plumbwell design build" to bring it up to date.`,
    );
  }
  io.stderr(`Writing the theme into ${STYLESHEET}.`);
  await files.write(STYLESHEET, next);
  return ok({
    say: `The theme in ${STYLESHEET} now matches ${DESIGN_FILE}.`,
    changed: true,
    ...details,
  });
}

/** True when the file's tokens are the neutral look's: nobody has chosen a look yet. */
export function isNeutralLook(text: string): boolean {
  const parsed = parseDesignFile(text);
  const neutral = parseDesignFile(renderDesignFile(lookFrom({})));
  if (!parsed.ok || !neutral.ok) return false;
  return (
    JSON.stringify({ ...parsed.tokens, name: "" }) ===
    JSON.stringify({ ...neutral.tokens, name: "" })
  );
}

type Flags = { [Key in "name" | "audience" | "tone" | "colour"]?: string | undefined };

/** Checks the answers and reads the colour. Returns the sentence to say when one cannot be used. */
export function checkAnswers(flags: Flags): { answers: Answers } | { say: string } {
  if (flags.name !== undefined && flags.name.trim().length > LONGEST_NAME) {
    return { say: `The name is too long. Give one of ${LONGEST_NAME} letters or fewer.` };
  }
  if (flags.audience !== undefined && flags.audience.trim().length > LONGEST_AUDIENCE) {
    return {
      say: `The answer to "who is it for" is too long. Give one of ${LONGEST_AUDIENCE} letters or fewer.`,
    };
  }
  let colour: string | undefined;
  if (flags.colour !== undefined && flags.colour.trim() !== "") {
    colour = readColour(flags.colour);
    if (colour === undefined) {
      return { say: `"${flags.colour.trim()}" is not a colour plumbwell can use. ${COLOUR_HELP}` };
    }
  }
  const given = (text: string | undefined) =>
    text === undefined || text.trim() === "" ? undefined : text;
  return {
    answers: {
      name: given(flags.name),
      audience: given(flags.audience),
      tone: given(flags.tone),
      colour,
    },
  };
}

/** Asks each question that has no answer yet. An empty answer skips the question. */
async function askMissing(
  flags: Flags,
  io: Io,
  ask: (question: string) => Promise<string>,
): Promise<Flags> {
  const answered: Flags = { ...flags };
  io.stderr(QUESTIONS_INTRO);
  for (const question of QUESTIONS) {
    if (answered[question.id] !== undefined) continue;
    let reply = (await ask(`${question.ask} ${question.hint}`)).trim();
    while (question.id === "colour" && reply !== "" && readColour(reply) === undefined) {
      reply = (await ask(`${COLOUR_HELP} Or leave it empty.`)).trim();
    }
    if (reply !== "") answered[question.id] = reply;
  }
  return answered;
}

/** `plumbwell design init`: writes DESIGN.md from the answers, then builds the theme. */
export async function runInit(args: string[], io: Io, files: AppFiles): Promise<Result> {
  let flags: Flags;
  let yes: boolean;
  try {
    const { values } = parseArgs({
      args,
      allowPositionals: false,
      options: {
        name: { type: "string" },
        audience: { type: "string" },
        tone: { type: "string" },
        colour: { type: "string" },
        color: { type: "string" },
        yes: { type: "boolean" },
      },
    });
    flags = {
      name: values.name,
      audience: values.audience,
      tone: values.tone,
      colour: values.colour ?? values.color,
    };
    yes = values.yes === true;
  } catch (err) {
    return unknownOption("design init", err);
  }

  const firstCheck = checkAnswers(flags);
  if ("say" in firstCheck) return failed("design_answer_invalid", firstCheck.say);

  const existing = await files.read(DESIGN_FILE);
  const anyAnswer = Object.values(flags).some((value) => value !== undefined);
  // A file that still holds the neutral look is no one's choice, so it may be replaced.
  if (existing !== undefined && !isNeutralLook(existing) && !yes) {
    const how = `To replace it, run "plumbwell design init" again with --yes.`;
    if (anyAnswer) {
      return failed(
        "design_file_exists",
        `${DESIGN_FILE} already holds a look for this app, so it was not changed. ${how}`,
      );
    }
    return ok({
      say: `${DESIGN_FILE} already holds a look for this app and was left as it is. ${how}`,
      written: false,
      design_file: DESIGN_FILE,
    });
  }

  // Asked only where there is a person to answer; otherwise the neutral value is used at once.
  if (io.isTerminal && io.ask !== undefined && !yes) flags = await askMissing(flags, io, io.ask);
  const checked = checkAnswers(flags);
  if ("say" in checked) return failed("design_answer_invalid", checked.say);

  const before = existing === undefined ? undefined : parseDesignFile(existing);
  const look = lookFrom(checked.answers, before?.ok === true ? before.tokens.name : NEUTRAL_NAME);
  const text = renderDesignFile(look);
  const parsed = parseDesignFile(text);
  // What this command writes must be readable by the command that builds from it.
  if (!parsed.ok) throw new Error(describeProblems(DESIGN_FILE, parsed.problems));
  if (text !== existing) await files.write(DESIGN_FILE, text);

  const built = await buildTheme(parsed.tokens, false, io, files);
  if (built.status !== "ok") return built;

  const toneName = Object.entries(TONES).find(([, tone]) => tone === look.tone)?.[0];
  const isNeutral = look.tone === NEUTRAL_TONE && checked.answers.colour === undefined;
  const adjusted =
    look.colourAsked === undefined
      ? ""
      : ` The colour was made a little darker, to ${look.colours.primary}, so that text in it can be read.`;
  return ok({
    say: isNeutral
      ? `${DESIGN_FILE} holds a plain look for now, and the theme in ${STYLESHEET} is built from it. Run "plumbwell design init" with a tone and a colour whenever you want to choose one.`
      : `${DESIGN_FILE} now describes the look of ${look.name}, and the theme in ${STYLESHEET} is built from it.${adjusted}`,
    written: true,
    design_file: DESIGN_FILE,
    stylesheet: STYLESHEET,
    name: look.name,
    look: isNeutral ? "neutral" : "chosen",
    tone: toneName ?? null,
    colour: look.colours.primary,
    colour_adjusted: look.colourAsked !== undefined,
  });
}
