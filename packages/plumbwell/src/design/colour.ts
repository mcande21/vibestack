// Colour arithmetic for the design commands: reading a colour, the contrast between two
// colours (WCAG 2.x), and moving a colour's lightness while keeping its hue (OKLCH).
// Pure: values in, values out. No library: the sums are short and fixed.

/** Red, green and blue, each from 0 to 1, as a screen shows them (sRGB). */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** Lightness 0 to 1, chroma (how strong the colour is) from 0, hue in degrees. */
export interface Oklch {
  l: number;
  c: number;
  h: number;
}

/** The contrast body text needs against what is behind it (WCAG 2.x, level AA). */
export const TEXT_CONTRAST = 4.5;

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Reads `#rgb` or `#rrggbb`. Anything else is not a colour here. */
export function parseHex(text: string): Rgb | undefined {
  const match = HEX.exec(text.trim());
  if (match === null) return undefined;
  const digits = match[1] ?? "";
  const full = digits.length === 3 ? [...digits].map((digit) => digit + digit).join("") : digits;
  const channel = (start: number) => Number.parseInt(full.slice(start, start + 2), 16) / 255;
  return { r: channel(0), g: channel(2), b: channel(4) };
}

/** Writes a colour as `#rrggbb`, lower case. */
export function toHex(colour: Rgb): string {
  const channel = (value: number) =>
    Math.round(Math.min(1, Math.max(0, value)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${channel(colour.r)}${channel(colour.g)}${channel(colour.b)}`;
}

/** The same colour as `#rrggbb` in lower case, or nothing when the text is not a colour. */
export function normaliseHex(text: string): string | undefined {
  const colour = parseHex(text);
  return colour === undefined ? undefined : toHex(colour);
}

function toLinear(value: number): number {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function fromLinear(value: number): number {
  return value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
}

/** How bright a colour is to the eye, 0 to 1 (WCAG "relative luminance"). */
export function luminance(colour: Rgb): number {
  return 0.2126 * toLinear(colour.r) + 0.7152 * toLinear(colour.g) + 0.0722 * toLinear(colour.b);
}

/** The contrast ratio of two colours, from 1 (the same) to 21 (black on white). */
export function contrast(a: Rgb, b: Rgb): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
}

/** The contrast ratio of two colours written as hex. Throws on text that is not a colour: a bug. */
export function contrastOfHex(a: string, b: string): number {
  return contrast(mustParse(a), mustParse(b));
}

/** What is seen when `top` is painted over `under` at `alpha` (0 to 1). */
export function over(top: Rgb, under: Rgb, alpha: number): Rgb {
  const mix = (x: number, y: number) => x * alpha + y * (1 - alpha);
  return { r: mix(top.r, under.r), g: mix(top.g, under.g), b: mix(top.b, under.b) };
}

export function toOklch(colour: Rgb): Oklch {
  const r = toLinear(colour.r);
  const g = toLinear(colour.g);
  const b = toLinear(colour.b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const greenRed = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const blueYellow = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const hue = (Math.atan2(blueYellow, greenRed) * 180) / Math.PI;
  return { l: lightness, c: Math.hypot(greenRed, blueYellow), h: hue < 0 ? hue + 360 : hue };
}

function oklchToLinear(colour: Oklch): Rgb {
  const angle = (colour.h * Math.PI) / 180;
  const greenRed = colour.c * Math.cos(angle);
  const blueYellow = colour.c * Math.sin(angle);
  const l = (colour.l + 0.3963377774 * greenRed + 0.2158037573 * blueYellow) ** 3;
  const m = (colour.l - 0.1055613458 * greenRed - 0.0638541728 * blueYellow) ** 3;
  const s = (colour.l - 0.0894841775 * greenRed - 1.291485548 * blueYellow) ** 3;
  return {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  };
}

function isOnScreen(linear: Rgb): boolean {
  const margin = 0.0005;
  return [linear.r, linear.g, linear.b].every((value) => value >= -margin && value <= 1 + margin);
}

/**
 * The colour a screen can show that is nearest to the one asked for. Where the colour is too
 * strong for its lightness, the strength is lowered and the lightness and hue are kept.
 */
export function fromOklch(colour: Oklch): Rgb {
  const lightness = Math.min(1, Math.max(0, colour.l));
  let chroma = Math.max(0, colour.c);
  if (!isOnScreen(oklchToLinear({ l: lightness, c: chroma, h: colour.h }))) {
    let low = 0;
    let high = chroma;
    for (let step = 0; step < 24; step += 1) {
      const middle = (low + high) / 2;
      if (isOnScreen(oklchToLinear({ l: lightness, c: middle, h: colour.h }))) low = middle;
      else high = middle;
    }
    chroma = low;
  }
  const linear = oklchToLinear({ l: lightness, c: chroma, h: colour.h });
  const clamp = (value: number) =>
    Math.min(1, Math.max(0, fromLinear(Math.min(1, Math.max(0, value)))));
  return { r: clamp(linear.r), g: clamp(linear.g), b: clamp(linear.b) };
}

/** A colour from its lightness, strength and hue, as hex. */
export function hexOfOklch(l: number, c: number, h: number): string {
  return toHex(fromOklch({ l, c, h }));
}

/** The same hue and strength at another lightness, as hex. */
export function withLightness(
  hex: string,
  lightness: number,
  mostChroma = Number.POSITIVE_INFINITY,
): string {
  const colour = toOklch(mustParse(hex));
  return hexOfOklch(lightness, Math.min(colour.c, mostChroma), colour.h);
}

/**
 * Moves the lightness of `text` away from what is behind it until the two reach `least`, and
 * returns it as hex. `behind` is given the candidate, because a tinted background can be made
 * from the text colour itself. Returns the furthest it could go when `least` cannot be reached.
 */
export function readableOn(
  text: string,
  behind: (candidate: Rgb) => Rgb,
  least: number = TEXT_CONTRAST,
): string {
  const start = mustParse(text);
  if (contrast(start, behind(start)) >= least) return toHex(start);
  const colour = toOklch(start);
  const direction = luminance(behind(start)) < 0.18 ? 1 : -1;
  let best = toHex(start);
  for (let step = 1; step <= 100; step += 1) {
    const lightness = colour.l + direction * step * 0.01;
    if (lightness < 0 || lightness > 1) break;
    const candidate = fromOklch({ l: lightness, c: colour.c, h: colour.h });
    best = toHex(candidate);
    // Measured on the rounded value, because that is the one written to the file.
    const written = mustParse(best);
    if (contrast(written, behind(written)) >= least) return best;
  }
  return best;
}

/** Whichever of two colours stands out more against `behind`. */
export function clearerOn(behind: string, first: string, second: string): string {
  return contrastOfHex(first, behind) >= contrastOfHex(second, behind) ? first : second;
}

/** Reads a hex colour that has already been checked. Throws otherwise: that is a bug. */
export function mustParse(hex: string): Rgb {
  const colour = parseHex(hex);
  if (colour === undefined) throw new Error(`"${hex}" is not a colour written as #rrggbb.`);
  return colour;
}
