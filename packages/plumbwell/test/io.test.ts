import { describe, expect, it } from "vitest";
import { hideSecrets, hideSecretsIn, isSecretName, MASK } from "../src/io.js";
import { capture, keyShaped } from "./helpers.js";

describe("isSecretName", () => {
  it("knows a secret by the end of its name", () => {
    for (const name of ["SUPABASE_SECRET_KEY", "CRON_SECRET", "VERCEL_TOKEN", "DB_PASSWORD"]) {
      expect(isSecretName(name)).toBe(true);
    }
    expect(isSecretName("NEXT_PUBLIC_SUPABASE_URL")).toBe(false);
    expect(isSecretName("KEY_NAME")).toBe(false);
  });
});

describe("hideSecrets", () => {
  it("masks a secret's value in text, every time it appears", () => {
    const key = keyShaped();
    const text = hideSecrets(`Sent ${key} and again ${key}.`, { SUPABASE_SECRET_KEY: key });
    expect(text).toBe(`Sent ${MASK} and again ${MASK}.`);
  });

  it("masks a secret's value in a JSON document", () => {
    const key = `${keyShaped()}"with\\marks`;
    const document = JSON.stringify({ status: "ok", found: key });
    const hidden = hideSecrets(document, { API_TOKEN: key });
    expect(JSON.parse(hidden)).toEqual({ status: "ok", found: MASK });
  });

  it("leaves a short value alone", () => {
    expect(hideSecrets("The password is short.", { DB_PASSWORD: "short" })).toBe(
      "The password is short.",
    );
  });

  it("leaves the value of a setting that is not a secret", () => {
    const url = "https://example.supabase.co";
    expect(hideSecrets(`Using ${url}`, { NEXT_PUBLIC_SUPABASE_URL: url })).toBe(`Using ${url}`);
  });

  it("masks the longer of two overlapping secrets whole", () => {
    const key = keyShaped();
    const env = { A_KEY: key, B_TOKEN: `${key}-longer` };
    expect(hideSecrets(`x ${key}-longer y`, env)).toBe(`x ${MASK} y`);
  });
});

describe("hideSecretsIn", () => {
  it("passes both streams through hideSecrets", () => {
    const key = keyShaped();
    const { io, out, err } = capture({ SERVICE_SECRET: key });
    const safe = hideSecretsIn(io);
    safe.stdout(`out ${key}`);
    safe.stderr(`err ${key}`);
    expect(out).toEqual([`out ${MASK}`]);
    expect(err).toEqual([`err ${MASK}`]);
  });
});
