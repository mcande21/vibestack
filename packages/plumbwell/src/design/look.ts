// From a person's answers to a look, and from a look to the text of DESIGN.md.
// Pure: values in, values out. A missing answer takes its neutral value, so with no answers
// at all the result is the neutral look.
import { clearerOn, hexOfOklch, mustParse, normaliseHex, readableOn, toOklch } from "./colour.js";
import { COLOUR_NAMES, type Colours } from "./design-file.js";

/** The colours of the neutral look: greys, with a red that can be read where the primitives use it. */
export const NEUTRAL_COLOURS: Colours = {
  background: "#ffffff",
  "on-background": "#0a0a0a",
  surface: "#ffffff",
  "on-surface": "#0a0a0a",
  primary: "#171717",
  "on-primary": "#fafafa",
  secondary: "#f5f5f5",
  "on-secondary": "#171717",
  muted: "#f5f5f5",
  "on-muted": "#6b6b6b",
  accent: "#f5f5f5",
  "on-accent": "#171717",
  destructive: "#c70a14",
  border: "#e5e5e5",
  ring: "#a1a1a1",
};

/** What a tone decides: the fonts, the corners, the room between things and the weight of headings. */
export interface ToneLook {
  headingFont: string;
  bodyFont: string;
  /** The corner radius in pixels. */
  radius: number;
  /** One step of the spacing scale in pixels. */
  spacingUnit: number;
  headingWeight: number;
  /** The space between a heading's letters, in em. */
  headingTracking: number;
  /** One sentence for DESIGN.md on what this tone is going for. */
  intent: string;
}

/** The look used when no tone is chosen, or the tone is not one of the list. */
export const NEUTRAL_TONE: ToneLook = {
  headingFont: "Geist",
  bodyFont: "Geist",
  radius: 10,
  spacingUnit: 4,
  headingWeight: 600,
  headingTracking: -0.01,
  intent: "Plain and quiet, so that the content is what a person notices.",
};

/**
 * The fixed list of tones. Every font named here is loaded by the app's layout; a tone that
 * names another font needs that font added there first.
 */
export const TONES: Readonly<Record<string, ToneLook>> = {
  calm: {
    headingFont: "Geist",
    bodyFont: "Geist",
    radius: 12,
    spacingUnit: 4.25,
    headingWeight: 500,
    headingTracking: -0.01,
    intent:
      "Calm: light headings, soft corners and a little more room, so nothing on the page shouts.",
  },
  friendly: {
    headingFont: "Nunito",
    bodyFont: "Nunito",
    radius: 16,
    spacingUnit: 4.25,
    headingWeight: 700,
    headingTracking: 0,
    intent: "Friendly: a rounded font and round corners, so the app feels easy to approach.",
  },
  bold: {
    headingFont: "Geist",
    bodyFont: "Geist",
    radius: 4,
    spacingUnit: 4,
    headingWeight: 800,
    headingTracking: -0.03,
    intent:
      "Bold: heavy, tight headings and nearly square corners, so the app looks sure of itself.",
  },
  serious: {
    headingFont: "Source Serif 4",
    bodyFont: "Geist",
    radius: 6,
    spacingUnit: 4,
    headingWeight: 600,
    headingTracking: -0.01,
    intent:
      "Serious: headings in a serif font and small corners, so the app reads as careful and exact.",
  },
};

export const TONE_NAMES = Object.keys(TONES);

/** Colours a person can name in a word. A grey gives the neutral look's own greys. */
export const NAMED_COLOURS: Readonly<Record<string, string>> = {
  red: "#dc2626",
  orange: "#ea580c",
  yellow: "#eab308",
  green: "#16a34a",
  teal: "#0d9488",
  blue: "#2563eb",
  indigo: "#4f46e5",
  purple: "#9333ea",
  pink: "#db2777",
  brown: "#92400e",
  grey: "#171717",
  gray: "#171717",
  black: "#171717",
};

/** A colour as a person may give it: a name from the list, or `#rrggbb` with or without the #. */
export function readColour(answer: string): string | undefined {
  const text = answer.trim().toLowerCase();
  const named = NAMED_COLOURS[text];
  if (named !== undefined) return named;
  return normaliseHex(text.startsWith("#") ? text : `#${text}`);
}

/** The answers a person gave. Each may be missing. */
export interface Answers {
  name?: string | undefined;
  audience?: string | undefined;
  tone?: string | undefined;
  /** Already read with `readColour`. */
  colour?: string | undefined;
}

/** Everything DESIGN.md says. */
export interface Look {
  name: string;
  audience?: string | undefined;
  /** The tone as the person wrote it. Kept in the prose even when it is not one of the list. */
  toneWords?: string | undefined;
  tone: ToneLook;
  colours: Colours;
  /** The colour the person asked for, when the primary colour had to be made darker to be read. */
  colourAsked?: string | undefined;
}

export const NEUTRAL_NAME = "My App";

/** Below this strength a colour is a grey, and the neutral greys are used with it. */
const GREY_AT_MOST = 0.02;

/** A whole set of colours from one. The colour keeps its hue; the greys take a trace of it. */
export function coloursFrom(colour: string): Colours {
  const { c, h } = toOklch(mustParse(colour));
  const white = mustParse("#ffffff");
  // The primary colour is also used for text, so it must be readable on the page.
  const primary = readableOn(colour, () => white);
  const onPrimary = readableOn(
    clearerOn(primary, hexOfOklch(0.985, 0, h), hexOfOklch(0.205, Math.min(c, 0.02), h)),
    () => mustParse(primary),
  );
  if (c <= GREY_AT_MOST) return { ...NEUTRAL_COLOURS, primary, "on-primary": onPrimary };

  const trace = Math.min(c, 0.012);
  const text = hexOfOklch(0.145, trace, h);
  const strongText = hexOfOklch(0.205, trace, h);
  const muted = hexOfOklch(0.97, trace / 2, h);
  const accent = hexOfOklch(0.95, Math.min(c, 0.035), h);
  let quietText = hexOfOklch(0.52, trace, h);
  for (const behind of [muted, "#ffffff"]) {
    quietText = readableOn(quietText, () => mustParse(behind));
  }
  return {
    background: "#ffffff",
    "on-background": text,
    surface: "#ffffff",
    "on-surface": text,
    primary,
    "on-primary": onPrimary,
    secondary: muted,
    "on-secondary": strongText,
    muted,
    "on-muted": quietText,
    accent,
    "on-accent": readableOn(strongText, () => mustParse(accent)),
    destructive: NEUTRAL_COLOURS.destructive,
    border: hexOfOklch(0.922, trace, h),
    ring: hexOfOklch(0.708, Math.min(c, 0.1), h),
  };
}

function tidy(text: string | undefined): string | undefined {
  const tidied = text?.replace(/\s+/g, " ").trim();
  return tidied === undefined || tidied === "" ? undefined : tidied;
}

/** The look that follows from the answers. `nameNow` is the name to keep when none is given. */
export function lookFrom(answers: Answers, nameNow: string = NEUTRAL_NAME): Look {
  const toneWords = tidy(answers.tone);
  const colours = answers.colour === undefined ? NEUTRAL_COLOURS : coloursFrom(answers.colour);
  return {
    name: tidy(answers.name) ?? nameNow,
    audience: tidy(answers.audience),
    toneWords,
    tone: (toneWords === undefined ? undefined : TONES[toneWords.toLowerCase()]) ?? NEUTRAL_TONE,
    colours,
    colourAsked:
      answers.colour !== undefined && colours.primary !== answers.colour
        ? answers.colour
        : undefined,
  };
}

function px(value: number): string {
  return `${value}px`;
}

function em(value: number): string {
  return `${value}em`;
}

/** The text of DESIGN.md for a look, in Google's DESIGN.md format. */
export function renderDesignFile(look: Look): string {
  const { tone, colours } = look;
  const isNeutralColour = COLOUR_NAMES.every((name) => colours[name] === NEUTRAL_COLOURS[name]);
  const description =
    look.audience === undefined
      ? "The look of this app: its colours, type, corners and spacing."
      : `The look of this app, made for ${look.audience}.`;

  const overview = [
    look.audience === undefined
      ? `This file is the one place that says how ${look.name} looks. Nobody has yet said who the app is for; when that is known, say it here.`
      : `This file is the one place that says how ${look.name} looks. The app is for ${look.audience}, and every choice below is made with them in mind.`,
    tone.intent,
  ];
  if (look.toneWords !== undefined && tone === NEUTRAL_TONE) {
    overview.push(
      `The tone asked for was "${look.toneWords}". It is not one of the tones the tokens can be set from (${TONE_NAMES.join(", ")}), so the tokens are the plain ones; keep these words in mind when writing and laying out pages.`,
    );
  }

  const colourWhy = isNeutralColour
    ? "No colour has been chosen yet, so the look is greys: nearly black for the main action, white for the page."
    : `One colour, \`${colours.primary}\`, carries the main action on each page. The greys around it take a trace of the same colour so that they sit well together.`;
  const colourAsked =
    look.colourAsked === undefined
      ? []
      : [
          `The colour asked for was \`${look.colourAsked}\`. It was made a little darker, keeping its hue, so that text in it can be read on a white page.`,
        ];

  const lines = [
    "---",
    "version: alpha",
    `name: ${JSON.stringify(look.name)}`,
    `description: ${JSON.stringify(description)}`,
    "colors:",
    ...COLOUR_NAMES.map((name) => `  ${name}: "${colours[name]}"`),
    "typography:",
    "  heading:",
    `    fontFamily: ${tone.headingFont}`,
    `    fontWeight: ${tone.headingWeight}`,
    `    letterSpacing: ${em(tone.headingTracking)}`,
    "  body:",
    `    fontFamily: ${tone.bodyFont}`,
    "    fontSize: 16px",
    "    lineHeight: 1.5",
    "  mono:",
    "    fontFamily: Geist Mono",
    "rounded:",
    `  lg: ${px(tone.radius)}`,
    "spacing:",
    `  unit: ${px(tone.spacingUnit)}`,
    "components:",
    "  page:",
    '    backgroundColor: "{colors.background}"',
    '    textColor: "{colors.on-background}"',
    "  card:",
    '    backgroundColor: "{colors.surface}"',
    '    textColor: "{colors.on-surface}"',
    '    rounded: "{rounded.lg}"',
    "  button-primary:",
    '    backgroundColor: "{colors.primary}"',
    '    textColor: "{colors.on-primary}"',
    '    rounded: "{rounded.lg}"',
    "  button-secondary:",
    '    backgroundColor: "{colors.secondary}"',
    '    textColor: "{colors.on-secondary}"',
    "  button-destructive:",
    '    backgroundColor: "{colors.background}"',
    '    textColor: "{colors.destructive}"',
    "  quiet-panel:",
    '    backgroundColor: "{colors.muted}"',
    '    textColor: "{colors.on-muted}"',
    "  menu-item-hover:",
    '    backgroundColor: "{colors.accent}"',
    '    textColor: "{colors.on-accent}"',
    "  input:",
    '    backgroundColor: "{colors.background}"',
    '    textColor: "{colors.on-background}"',
    '    rounded: "{rounded.lg}"',
    "---",
    "",
    `# ${look.name}`,
    "",
    "## Overview",
    "",
    overview.join(" "),
    "",
    "The tokens at the top of this file are the source of the app's theme. After changing one, run `npx plumbwell design build`: it writes the theme into the marked part of `src/app/globals.css`, for light and for dark. That part is never edited by hand. To choose the look again from a few plain answers, run `npx plumbwell design init --help`.",
    "",
    "## Colors",
    "",
    colourWhy,
    ...colourAsked,
    "",
    "- `primary` is for the one main action on a page, and for links. `on-primary` is the text on it.",
    "- `background` is the page and `surface` is a card, a dialog or a menu. `on-background` and `on-surface` are their text.",
    "- `secondary` is for an action that matters less. `muted` is a quiet panel, and `on-muted` is text that matters less, such as a caption.",
    "- `accent` is what a row or a menu item turns when the pointer is over it.",
    "- `destructive` is only for an action that cannot be undone, and for an error. It is darker than the usual red so that it can be read on the pale red behind it.",
    "- `border` is every line and the edge of every field. `ring` is the outline of whatever the keyboard is on.",
    "",
    "Every text colour meets the contrast standard (4.5 to 1) against what it sits on. Keep that true when changing one.",
    "",
    'The dark theme is worked out from these colours when the theme is built: the page turns dark, the text turns pale, and a coloured `primary` keeps its hue. To set a dark colour yourself, add a group named `dark` under `colors` with the same names, for example `dark:` and under it `primary: "#8ab4f8"`.',
    "",
    "## Typography",
    "",
    `Headings are in ${tone.headingFont} and body text is in ${tone.bodyFont}; code is in Geist Mono. Body text is 16 pixels, and no text a person must read is under 12.`,
    "",
    "The app's layout, `src/app/layout.tsx`, loads the fonts. A font named here that the layout does not load falls back to the device's own font, so add it there first, with a variable named `--font-` and the font's name in lower case with hyphens.",
    "",
    "## Layout",
    "",
    `Spacing goes in steps of \`spacing.unit\` (${px(tone.spacingUnit)}): every gap, padding and size in the app is a whole number of steps, so things line up. Lay a page out for a phone first, then let it widen.`,
    "",
    "## Shapes",
    "",
    `Corners are rounded by \`rounded.lg\` (${px(tone.radius)}) on cards, fields and buttons. Smaller and larger corners are worked out from it, so changing this one value changes them all.`,
    "",
    "## Components",
    "",
    "The basic parts (button, card, field and the rest) are in `src/components/ui/` and take their colours, corners and fonts from the theme. The pairs under `components` above say which text colour goes on which background.",
    "",
    "## Do's and Don'ts",
    "",
    "- Do use the theme's names in code (`bg-primary`, `text-muted-foreground`, `rounded-lg`), so a change here reaches every page.",
    "- Don't write a colour, a font or a corner size straight into a page.",
    "- Do keep one main action on a page in `primary`.",
    "- Don't edit the marked part of `src/app/globals.css`. Change this file and build the theme again.",
    "",
  ];
  return lines.join("\n");
}
