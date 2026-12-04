import { describe, expect, it } from "vitest";
import {
  checkSettings,
  describeProblems,
  describeSecretsUnderPublicNames,
  findSecretsUnderPublicNames,
} from "./env";

// Key-shaped values are built from parts so that no file holds one whole.
const tail = "x".repeat(24);
const publishableKey = ["sb", "publishable", tail].join("_");
const secretKey = ["sb", "secret", tail].join("_");
const url = "https://example.supabase.co";

describe("checkSettings", () => {
  it("reports every setting as not configured when nothing is present", () => {
    const settings = checkSettings({}, true);
    expect(settings.supabaseUrl.status).toBe("not_configured");
    expect(settings.supabasePublishableKey.status).toBe("not_configured");
    expect(settings.supabaseSecretKey.status).toBe("not_configured");
    expect(describeProblems(settings)).toHaveLength(3);
  });

  it("treats an empty value as not configured", () => {
    const settings = checkSettings({ NEXT_PUBLIC_SUPABASE_URL: "  " }, true);
    expect(settings.supabaseUrl.status).toBe("not_configured");
  });

  it("accepts well-formed settings", () => {
    const settings = checkSettings(
      {
        NEXT_PUBLIC_SUPABASE_URL: url,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishableKey,
        SUPABASE_SECRET_KEY: secretKey,
      },
      true,
    );
    expect(settings.supabaseUrl).toEqual({ status: "ok", value: url });
    expect(settings.supabasePublishableKey.status).toBe("ok");
    expect(settings.supabaseSecretKey.status).toBe("ok");
    expect(describeProblems(settings)).toEqual([]);
  });

  it("names a badly formed setting and never prints its value", () => {
    const settings = checkSettings(
      {
        NEXT_PUBLIC_SUPABASE_URL: "not a web address",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: secretKey,
        SUPABASE_SECRET_KEY: publishableKey,
      },
      true,
    );
    const messages = describeProblems(settings);
    expect(messages).toHaveLength(3);
    expect(messages[0]).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(messages[1]).toContain("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    expect(messages[2]).toContain("SUPABASE_SECRET_KEY");
    for (const message of messages) {
      expect(message).not.toContain("not a web address");
      expect(message).not.toContain(tail);
    }
  });

  it("refuses a web address that is not https", () => {
    const settings = checkSettings(
      { NEXT_PUBLIC_SUPABASE_URL: "http://example.supabase.co" },
      true,
    );
    expect(settings.supabaseUrl.status).toBe("invalid");
  });

  it("refuses the secret key in a browser, even when it is present", () => {
    const settings = checkSettings({ SUPABASE_SECRET_KEY: secretKey }, false);
    expect(settings.supabaseSecretKey.status).toBe("server_only");
    expect(JSON.stringify(settings)).not.toContain(tail);
  });
});

describe("findSecretsUnderPublicNames", () => {
  it("finds every secret ending under the public prefix", () => {
    expect(
      findSecretsUnderPublicNames([
        "NEXT_PUBLIC_STRIPE_SECRET",
        "NEXT_PUBLIC_API_TOKEN",
        "NEXT_PUBLIC_DB_PASSWORD",
        "NEXT_PUBLIC_SUPABASE_SECRET_KEY",
      ]),
    ).toEqual([
      "NEXT_PUBLIC_API_TOKEN",
      "NEXT_PUBLIC_DB_PASSWORD",
      "NEXT_PUBLIC_STRIPE_SECRET",
      "NEXT_PUBLIC_SUPABASE_SECRET_KEY",
    ]);
  });

  it("allows the publishable key, public names that are not secrets, and server names", () => {
    expect(
      findSecretsUnderPublicNames([
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "NEXT_PUBLIC_SUPABASE_URL",
        "SUPABASE_SECRET_KEY",
        "PATH",
      ]),
    ).toEqual([]);
  });
});

describe("describeSecretsUnderPublicNames", () => {
  it("names the setting", () => {
    expect(
      describeSecretsUnderPublicNames(["NEXT_PUBLIC_API_TOKEN", "HOME"]),
    ).toMatch(/^NEXT_PUBLIC_API_TOKEN would be visible/);
  });

  it("says nothing when there is none", () => {
    expect(describeSecretsUnderPublicNames(["NEXT_PUBLIC_SUPABASE_URL"])).toBeNull();
  });
});
