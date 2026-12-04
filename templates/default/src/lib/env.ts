// The app's settings, checked. This is the only module that reads
// `process.env`; everything else imports `env` from here.
//
// Rules this module enforces:
// - A setting that is missing is "not configured", never a crash.
// - A setting with the wrong shape is reported by name. Its value is never
//   put in a message.
// - A secret can be read only on the server.
// - No secret may sit under a `NEXT_PUBLIC_` name, because those names are
//   written into the code the browser downloads.
import { z } from "zod";

export type Setting =
  | { status: "ok"; value: string }
  | { status: "not_configured"; message: string }
  | { status: "invalid"; message: string }
  | { status: "server_only"; message: string };

export type Settings = {
  supabaseUrl: Setting;
  supabasePublishableKey: Setting;
  supabaseSecretKey: Setting;
};

type Source = Record<string, string | undefined>;

const PUBLIC_PREFIX = "NEXT_PUBLIC_";
const SECRET_ENDINGS = ["_KEY", "_SECRET", "_TOKEN", "_PASSWORD"];
// A publishable key is made to be seen by the browser, so its name may end
// `_KEY` under the public prefix.
const PUBLIC_NAMES_ALLOWED = ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];

const shapes = {
  NEXT_PUBLIC_SUPABASE_URL: {
    schema: z.url({ protocol: /^https$/ }),
    hint: "It should be a web address that starts with https://.",
  },
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
    schema: z.string().regex(/^sb_publishable_\S+$/),
    hint: "It should start with sb_publishable_.",
  },
  SUPABASE_SECRET_KEY: {
    schema: z.string().regex(/^sb_secret_\S+$/),
    hint: "It should start with sb_secret_.",
  },
} as const;

type SettingName = keyof typeof shapes;

function checkSetting(name: SettingName, raw: string | undefined): Setting {
  const value = raw?.trim() ?? "";
  if (value === "") {
    return {
      status: "not_configured",
      message: `${name} is not set yet. Finish setting up the project to add it.`,
    };
  }
  const { schema, hint } = shapes[name];
  if (!schema.safeParse(value).success) {
    return {
      status: "invalid",
      message: `${name} does not look right. ${hint}`,
    };
  }
  return { status: "ok", value };
}

/**
 * Checks the shape of every setting. `isServer` says where the code is
 * running; in a browser the secret key is refused whatever its value.
 */
export function checkSettings(source: Source, isServer: boolean): Settings {
  return {
    supabaseUrl: checkSetting(
      "NEXT_PUBLIC_SUPABASE_URL",
      source.NEXT_PUBLIC_SUPABASE_URL,
    ),
    supabasePublishableKey: checkSetting(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
    supabaseSecretKey: isServer
      ? checkSetting("SUPABASE_SECRET_KEY", source.SUPABASE_SECRET_KEY)
      : {
          status: "server_only",
          message: "SUPABASE_SECRET_KEY can be read only on the server.",
        },
  };
}

/** The names that would put a secret in the browser's code. */
export function findSecretsUnderPublicNames(names: string[]): string[] {
  return names
    .filter((name) => name.startsWith(PUBLIC_PREFIX))
    .filter((name) => !PUBLIC_NAMES_ALLOWED.includes(name))
    .filter((name) => SECRET_ENDINGS.some((ending) => name.endsWith(ending)))
    .sort();
}

/** One plain sentence per setting that is missing or wrong. */
export function describeProblems(settings: Settings): string[] {
  return Object.values(settings)
    .filter(
      (setting) =>
        setting.status === "not_configured" || setting.status === "invalid",
    )
    .map((setting) => setting.message);
}

/**
 * One plain sentence when a secret sits under a public name, or `null` when
 * none does. `next.config.ts` stops the app with it, before anything is sent
 * to a browser.
 */
export function describeSecretsUnderPublicNames(names: string[]): string | null {
  const found = findSecretsUnderPublicNames(names);
  if (found.length === 0) {
    return null;
  }
  return `${found.join(", ")} would be visible to everyone who opens the app, because a name that starts with ${PUBLIC_PREFIX} is sent to the browser. Rename it without ${PUBLIC_PREFIX} and read it on the server.`;
}

// Each name is written out in full: Next.js puts a public setting into the
// browser's code only where it sees the literal `process.env.NAME`.
export const env: Settings = checkSettings(
  {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
  },
  typeof window === "undefined",
);
