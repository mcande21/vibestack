// The app's name: what a person typed, turned into the folder's name and the name the app shows.
// Pure; the name enters here once and is trusted after that.

export const LONGEST_NAME = 50;

export interface AppName {
  /** The folder and the package: lower case, letters, digits and hyphens. "my-shop". */
  folder: string;
  /** What the app shows a person. "My Shop". */
  shown: string;
}

export type NameCheck =
  | { ok: true; name: AppName }
  | { ok: false; reason: "empty" | "must_start_with_letter" | "too_long" };

/** Checks what was typed and gives both forms of the name, or the reason it cannot be used. */
export function checkAppName(text: string): NameCheck {
  const typed = text.trim().replace(/\s+/g, " ");
  const folder = typed
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (folder === "") return { ok: false, reason: "empty" };
  if (!/^[a-z]/.test(folder)) return { ok: false, reason: "must_start_with_letter" };
  if (folder.length > LONGEST_NAME) return { ok: false, reason: "too_long" };
  // A name already written as a folder name ("my-shop") is shown as words ("My Shop").
  const shown = typed === folder ? titleOf(folder) : typed;
  return { ok: true, name: { folder, shown } };
}

function titleOf(folder: string): string {
  return folder
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
