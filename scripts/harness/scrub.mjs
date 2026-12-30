// What may not be in a recording, as pure functions: `scrub` replaces it before a recording is
// written, and `findLeaks` is the gate that says whether anything is left (decision record 0012).
// Both walk the same list, so the gate fails on exactly what the scrub would have replaced.
// A person's name outside a home folder or an email address has no shape to look for. Whoever
// makes a recording reads it for names.

/** In order: a shape that holds another comes first. No placeholder may match any pattern. */
const SHAPES = [
  // The sign-in part of an address, as in a database's connection string.
  {
    kind: "sign-in in an address",
    pattern: /(?<=:\/\/)[^\s/@<>:"']*:[^\s/@"']+(?=@)/g,
    put: "<sign-in>",
  },
  {
    kind: "email address",
    pattern: /[\w.%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g,
    put: "<email>",
  },
  {
    kind: "home folder",
    pattern: /(?:\/(?:home|Users)\/|[A-Za-z]:\\+Users\\+)[^\s/\\"'<>:]+/g,
    put: "<home>",
  },
  { kind: "home folder", pattern: /\/root(?=\/|\b)/g, put: "<home>" },
  { kind: "signed token", pattern: /\beyJ[\w-]+\.[\w-]+(?:\.[\w-]+)?/g, put: "<token>" },
  {
    kind: "key",
    pattern:
      /\b(?:sb_(?:secret|publishable)|sbp|gh[opsur]|github_pat|vc[a-z]|npm|sk|pk|rk)_[\w-]{8,}/g,
    put: "<key>",
  },
  {
    kind: "Vercel identifier",
    pattern: /\b(?:prj|team|dpl|icfg|usr|user)_[A-Za-z0-9]{16,}\b/g,
    put: "<vercel-id>",
  },
  {
    kind: "identifier",
    pattern: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
    put: "<id>",
  },
  // Supabase names a project with 20 small letters. So is the odd long word; it is replaced too.
  {
    kind: "project identifier",
    pattern: /(?<![A-Za-z0-9])[a-z]{20}(?![A-Za-z0-9])/g,
    put: "<project-ref>",
  },
  // Anything else long and random: letters and digits mixed. This also catches text in base64.
  {
    kind: "long random text",
    pattern: /(?<![\w+/-])(?=[\w+/-]*\d)(?=[\w+/-]*[A-Za-z])[A-Za-z0-9+_-][\w+-]{31,}={0,2}/g,
    put: "<random>",
  },
];

/**
 * The text with everything on the list replaced by a named placeholder.
 * @param {string} text
 * @returns {string}
 */
export function scrub(text) {
  return SHAPES.reduce((clean, { pattern, put }) => clean.replace(pattern, put), text);
}

/**
 * The kinds of value the scrub would replace. Never the values: a gate that prints them leaks.
 * @param {string} text
 * @returns {string[]}
 */
export function findLeaks(text) {
  const kinds = new Set();
  let rest = text;
  for (const { kind, pattern, put } of SHAPES) {
    const clean = rest.replace(pattern, put);
    if (clean !== rest) kinds.add(kind);
    rest = clean;
  }
  return [...kinds];
}

/**
 * The same, over every piece of text in a parsed document. The raw file is not enough: there a
 * line break is written "\n", and its "n" joins the word after it.
 * @param {unknown} value
 * @returns {string[]}
 */
export function findLeaksIn(value) {
  if (typeof value === "string") return findLeaks(value);
  if (typeof value !== "object" || value === null) return [];
  const found = Object.entries(value).flatMap(([key, item]) => [
    ...findLeaks(key),
    ...findLeaksIn(item),
  ]);
  return [...new Set(found)];
}
