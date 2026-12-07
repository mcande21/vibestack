// The questions that choose an app's look, as data, so that the command's help, the command
// when it asks in a terminal, and the skill that asks during set-up all use the same words.
// The wording follows the voice rules of the product specification, section 6.4: plain, one
// thing at a time, and never a question a person must answer to carry on.
import { NAMED_COLOURS, TONE_NAMES } from "./look.js";

export interface Question {
  /** The answer's key, and the flag that gives it: `--name`. */
  id: "name" | "audience" | "tone" | "colour";
  /** What to ask. */
  ask: string;
  /** What to add when the person is unsure. */
  hint: string;
  /** An answer to show as an example. */
  example: string;
}

const COLOUR_WORDS = Object.keys(NAMED_COLOURS).filter((name) => name !== "gray");

export const QUESTIONS: readonly Question[] = [
  {
    id: "name",
    ask: "What is your app called?",
    hint: "A working name is fine. You can change it later.",
    example: "Trailhead",
  },
  {
    id: "audience",
    ask: "Who is it for?",
    hint: "A few words about the people who will use it.",
    example: "people who run a small climbing gym",
  },
  {
    id: "tone",
    ask: `How should it feel: ${TONE_NAMES.join(", ")}, or your own words?`,
    hint: "One of those words sets the fonts and the corners. Your own words are kept as a note for whoever builds the pages.",
    example: "friendly",
  },
  {
    id: "colour",
    ask: "Is there a colour you want it built around?",
    hint: `A word such as ${COLOUR_WORDS.slice(0, 4).join(", ")}, or a colour code such as #2563eb.`,
    example: "green",
  },
];

/** Said once before the questions. */
export const QUESTIONS_INTRO =
  "A few questions about how your app should look. Leave any of them empty to skip it; a plain look is used, and you can choose again later.";

/** The sentence for an answer that is not a colour. */
export const COLOUR_HELP = `A colour is a word (${COLOUR_WORDS.join(", ")}) or a code of six letters and digits after a #, such as #2563eb.`;
