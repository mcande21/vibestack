// Turns the tokens of DESIGN.md into the theme part of the stylesheet: the light values as
// the file states them, the dark values worked out from the light ones, and the marked block
// that holds both. Pure: values in, text out.
// This module enforces the rule that a generated part is never edited by hand: only the
// lines between the two markers are replaced, and `isThemeCurrent` finds an edit made there.
import {
  clearerOn,
  hexOfOklch,
  mustParse,
  over,
  type Rgb,
  readableOn,
  toHex,
  toOklch,
  withLightness,
} from "./colour.js";
import type { ColourName, Colours, DesignTokens } from "./design-file.js";

export const THEME_START = "plumbwell:theme:start";
export const THEME_END = "plumbwell:theme:end";

const START_LINE = `/* ${THEME_START} (generated from DESIGN.md by "plumbwell design build"; do not edit between these two comments: change DESIGN.md and run the command again) */`;
const END_LINE = `/* ${THEME_END} */`;

/** A colour this weak is a grey with a tint; a stronger one is a colour in its own right. */
const TINT_AT_MOST = 0.05;

/** The lightness of each quiet colour in the dark theme (OKLCH, 0 to 1). */
const DARK_LIGHTNESS = {
  background: 0.145,
  surface: 0.205,
  secondary: 0.269,
  muted: 0.269,
  accent: 0.269,
  border: 0.3,
  ring: 0.556,
  text: 0.985,
  quietText: 0.708,
  textOnColour: 0.205,
  colour: 0.7,
} as const;

/** How strongly the destructive colour tints the button behind its own text, light and dark. */
export const DESTRUCTIVE_TINT = { light: 0.1, dark: 0.2 } as const;

/** Each pair of a text colour and what is behind it. Used to work out dark, and by the tests. */
export const TEXT_PAIRS: readonly (readonly [ColourName, ColourName])[] = [
  ["on-background", "background"],
  ["on-surface", "surface"],
  ["on-primary", "primary"],
  ["on-secondary", "secondary"],
  ["on-muted", "muted"],
  ["on-muted", "background"],
  ["on-muted", "surface"],
  ["on-accent", "accent"],
  ["primary", "background"],
];

/** The dark theme's colours, worked out from the light ones. A colour the file states for dark is kept. */
export function deriveDark(light: Colours, stated: Partial<Colours> = {}): Colours {
  const quiet = (name: "background" | "surface" | "secondary" | "muted" | "accent"): string =>
    isTint(light[name])
      ? withLightness(light[name], DARK_LIGHTNESS[name], TINT_AT_MOST)
      : withLightness(light[name], DARK_LIGHTNESS.colour);

  const dark = {} as Colours;
  dark.background = stated.background ?? quiet("background");
  dark.surface = stated.surface ?? quiet("surface");
  dark.secondary = stated.secondary ?? quiet("secondary");
  dark.muted = stated.muted ?? quiet("muted");
  dark.accent = stated.accent ?? quiet("accent");
  dark.border = stated.border ?? withLightness(light.border, DARK_LIGHTNESS.border, TINT_AT_MOST);
  dark.ring = stated.ring ?? withLightness(light.ring, DARK_LIGHTNESS.ring);
  // A grey primary turns over (dark on light becomes light on dark); a coloured one keeps
  // its hue and is lifted until it can be read on the dark page.
  dark.primary =
    stated.primary ??
    (isTint(light.primary)
      ? withLightness(light.primary, 0.922)
      : readableOn(
          withLightness(
            light.primary,
            Math.max(toOklch(mustParse(light.primary)).l, DARK_LIGHTNESS.colour),
          ),
          () => mustParse(dark.background),
        ));

  const textOn = (name: "background" | "surface" | "primary" | "secondary" | "accent"): string => {
    const on = `on-${name}` as ColourName;
    const pale = withLightness(light[on], DARK_LIGHTNESS.text, TINT_AT_MOST);
    const deep = withLightness(light[on], DARK_LIGHTNESS.textOnColour, TINT_AT_MOST);
    return readableOn(clearerOn(dark[name], pale, deep), () => mustParse(dark[name]));
  };
  dark["on-background"] = stated["on-background"] ?? textOn("background");
  dark["on-surface"] = stated["on-surface"] ?? textOn("surface");
  dark["on-primary"] = stated["on-primary"] ?? textOn("primary");
  dark["on-secondary"] = stated["on-secondary"] ?? textOn("secondary");
  dark["on-accent"] = stated["on-accent"] ?? textOn("accent");

  let quietText = withLightness(light["on-muted"], DARK_LIGHTNESS.quietText, TINT_AT_MOST);
  for (const behind of ["muted", "background", "surface"] as const) {
    quietText = readableOn(quietText, () => mustParse(dark[behind]));
  }
  dark["on-muted"] = stated["on-muted"] ?? quietText;

  dark.destructive =
    stated.destructive ??
    destructiveFor(withLightness(light.destructive, 0.704, 0.191), dark, DESTRUCTIVE_TINT.dark);
  return dark;
}

/**
 * A destructive colour that can be read as text on a button tinted with itself, which is how
 * the primitives use it, on the page and on a card.
 */
export function destructiveFor(
  colour: string,
  theme: Pick<Colours, "background" | "surface">,
  tint: number,
): string {
  let result = colour;
  for (const under of [theme.background, theme.surface]) {
    result = readableOn(result, (candidate) => over(candidate, mustParse(under), tint));
  }
  return result;
}

function isTint(hex: string): boolean {
  return toOklch(mustParse(hex)).c <= TINT_AT_MOST;
}

function mix(a: string, b: string): string {
  const half = (x: Rgb, y: Rgb): Rgb => over(x, y, 0.5);
  return toHex(half(mustParse(a), mustParse(b)));
}

/** Five steps for charts: greys for a grey primary, otherwise the primary's hue from pale to deep. */
function chartColours(primary: string): string[] {
  const { c, h } = toOklch(mustParse(primary));
  const strength = c <= TINT_AT_MOST ? 0 : c;
  return [0.87, 0.556, 0.439, 0.371, 0.269].map((lightness) => hexOfOklch(lightness, strength, h));
}

/** The stylesheet's colour variables for one theme, in the order they are written. */
function colourVariables(colours: Colours, sidebar: string): [string, string][] {
  const charts = chartColours(colours.primary);
  return [
    ["background", colours.background],
    ["foreground", colours["on-background"]],
    ["card", colours.surface],
    ["card-foreground", colours["on-surface"]],
    ["popover", colours.surface],
    ["popover-foreground", colours["on-surface"]],
    ["primary", colours.primary],
    ["primary-foreground", colours["on-primary"]],
    ["secondary", colours.secondary],
    ["secondary-foreground", colours["on-secondary"]],
    ["muted", colours.muted],
    ["muted-foreground", colours["on-muted"]],
    ["accent", colours.accent],
    ["accent-foreground", colours["on-accent"]],
    ["destructive", colours.destructive],
    ["border", colours.border],
    ["input", colours.border],
    ["ring", colours.ring],
    ...charts.map((colour, index): [string, string] => [`chart-${index + 1}`, colour]),
    ["sidebar", sidebar],
    ["sidebar-foreground", colours["on-surface"]],
    ["sidebar-primary", colours.primary],
    ["sidebar-primary-foreground", colours["on-primary"]],
    ["sidebar-accent", colours.accent],
    ["sidebar-accent-foreground", colours["on-accent"]],
    ["sidebar-border", colours.border],
    ["sidebar-ring", colours.ring],
  ];
}

/**
 * A font as the stylesheet names it. A font the app's layout loads is given the variable
 * `--font-` and its name in lower case with hyphens; the name itself follows, for a font
 * already on the reader's device, and then the device's own font.
 */
export function fontStack(family: string, kind: "text" | "code"): string {
  const slug = family.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const rest =
    kind === "code"
      ? "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
      : "ui-sans-serif, system-ui, sans-serif";
  return `var(--font-${slug}, "${family}"), ${rest}`;
}

export interface Theme {
  light: [string, string][];
  dark: [string, string][];
}

/** Every variable of the theme, light and dark. */
export function themeOf(tokens: DesignTokens): Theme {
  const dark = deriveDark(tokens.colours, tokens.darkColours);
  const rest: [string, string][] = [
    ["radius", tokens.radius],
    ["space-unit", tokens.spacingUnit],
    ["font-body", fontStack(tokens.type.body.family, "text")],
    ["font-display", fontStack(tokens.type.heading.family, "text")],
    ["font-code", fontStack(tokens.type.mono.family, "code")],
    ["body-size", tokens.type.body.size],
    ["body-leading", tokens.type.body.leading],
    ["heading-weight", String(tokens.type.heading.weight)],
    ["heading-tracking", tokens.type.heading.tracking],
  ];
  return {
    light: [
      ...colourVariables(tokens.colours, mix(tokens.colours.background, tokens.colours.muted)),
      ...rest,
    ],
    dark: colourVariables(dark, dark.surface),
  };
}

/** The marked block, from its first marker to its last, with no line end after it. */
export function renderThemeBlock(tokens: DesignTokens): string {
  const theme = themeOf(tokens);
  const rule = (selector: string, variables: [string, string][]) => [
    `${selector} {`,
    ...variables.map(([name, value]) => `  --${name}: ${value};`),
    "}",
  ];
  return [
    START_LINE,
    ...rule(":root", theme.light),
    "",
    ...rule(".dark", theme.dark),
    END_LINE,
  ].join("\n");
}

interface Marked {
  /** Everything before the first marker's line. */
  before: string;
  /** From the first marker to the end of the last marker's line. */
  block: string;
  after: string;
  lineEnd: string;
}

function findBlock(stylesheet: string): Marked | undefined {
  const startAt = stylesheet.indexOf(THEME_START);
  const endAt = stylesheet.indexOf(THEME_END);
  if (startAt === -1 || endAt === -1 || endAt < startAt) return undefined;
  if (stylesheet.indexOf(THEME_START, startAt + 1) !== -1) return undefined;
  if (stylesheet.indexOf(THEME_END, endAt + 1) !== -1) return undefined;
  const from = stylesheet.lastIndexOf("\n", startAt) + 1;
  const nextLine = stylesheet.indexOf("\n", endAt);
  const lineEnd = stylesheet.includes("\r\n") ? "\r\n" : "\n";
  let to = nextLine === -1 ? stylesheet.length : nextLine;
  if (lineEnd === "\r\n" && stylesheet[to - 1] === "\r") to -= 1;
  return {
    before: stylesheet.slice(0, from),
    block: stylesheet.slice(from, to),
    after: stylesheet.slice(to),
    lineEnd,
  };
}

/** True when the stylesheet has the two markers, once each and in order. */
export function hasThemeMarkers(stylesheet: string): boolean {
  return findBlock(stylesheet) !== undefined;
}

/**
 * The stylesheet with its marked part replaced. Nothing outside the markers changes.
 * Returns nothing when the markers are not there.
 */
export function replaceThemeBlock(stylesheet: string, block: string): string | undefined {
  const found = findBlock(stylesheet);
  if (found === undefined) return undefined;
  return `${found.before}${block.replaceAll("\n", found.lineEnd)}${found.after}`;
}

/** True when the marked part is exactly what the tokens give. */
export function isThemeCurrent(stylesheet: string, tokens: DesignTokens): boolean {
  return replaceThemeBlock(stylesheet, renderThemeBlock(tokens)) === stylesheet;
}
