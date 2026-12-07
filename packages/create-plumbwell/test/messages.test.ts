import { describe, expect, it } from "vitest";
import * as messages from "../src/messages.js";

const AGAIN = "npx create-plumbwell my-app";

/** Every sentence a person can be given, by the code or the step it belongs to. */
const sentences: Record<string, string> = {
  unknown_option: messages.unknownOption("--nope"),
  name_missing: messages.nameMissing(),
  name_invalid: messages.nameInvalid("123", false),
  name_invalid_here: messages.nameInvalid("123", true),
  ask_again: messages.askAgain(),
  folder_in_use: messages.folderInUse("/work/my-app", false),
  folder_in_use_here: messages.folderInUse("/work", true),
  node_too_old: messages.nodeTooOld("20.1.0", "22.20.0"),
  git_missing: messages.gitMissing(),
  git_identity: messages.gitIdentity(),
  install_not_found: messages.installFailed("not_found", AGAIN),
  install_timed_out: messages.installFailed("timed_out", AGAIN),
  install_failed: messages.installFailed("failed", AGAIN),
  commit_failed: messages.commitFailed(AGAIN),
  done: messages.done("My App", "/work/my-app", true),
  done_not_installed: messages.done("My App", "/work/my-app", false),
};

describe("every message", () => {
  it.each(Object.entries(sentences))("%s is one plain line", (_code, say) => {
    expect(say).not.toContain("\n");
    expect(say.length).toBeGreaterThan(20);
    expect(say.length).toBeLessThan(330);
    expect(say).not.toMatch(/\b(Error|undefined|null|ENOENT|stack)\b/);
  });

  it("says what to do next in each", () => {
    expect(sentences.name_missing).toContain("npx create-plumbwell my-app");
    expect(sentences.name_invalid_here).toContain("--here");
    expect(sentences.folder_in_use).toContain("Choose another name");
    expect(sentences.folder_in_use).toContain("/work/my-app");
    expect(sentences.folder_in_use_here).toContain("empty folder");
    expect(sentences.node_too_old).toContain(messages.NODE_URL);
    expect(sentences.git_missing).toContain(messages.GIT_URL);
    expect(sentences.install_failed).toContain(AGAIN);
    expect(sentences.install_timed_out).toContain("took too long");
    expect(sentences.install_not_found).toContain("was not found");
    expect(sentences.commit_failed).toContain(AGAIN);
    expect(sentences.done).toContain("npx plumbwell setup");
    expect(sentences.done_not_installed).toContain("npm install");
  });

  it("names every flag in the help", () => {
    const help = messages.help("1.2.3");
    for (const flag of ["--here", "--no-install", "--json", "--help", "--version"]) {
      expect(help).toContain(flag);
    }
    expect(help).toContain("v1.2.3");
  });
});
