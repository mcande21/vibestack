import { describe, expect, it } from "vitest";
import { run } from "../src/cli.js";

function capture() {
  const logs: string[] = [];
  const errors: string[] = [];
  return {
    logs,
    errors,
    out: { log: (m: string) => logs.push(m), error: (m: string) => errors.push(m) },
  };
}

describe("create-vibestack cli", () => {
  it("prints help", async () => {
    const { out, logs } = capture();
    expect(await run(["--help"], out)).toBe(0);
    expect(logs.join("\n")).toContain("Usage:");
  });

  it("prints the version", async () => {
    const { out, logs } = capture();
    expect(await run(["-v"], out)).toBe(0);
    expect(logs[0]).toMatch(/^\d+\.\d+\.\d+/);
  });

  it("rejects unknown options", async () => {
    const { out, errors } = capture();
    expect(await run(["--nope"], out)).toBe(1);
    expect(errors.join("\n")).toContain("--help");
  });
});
