import { describe, expect, it } from "vitest";
import { type FolderFacts, planScaffold } from "../src/plan.js";

const empty: FolderFacts = { entries: [], copied: false, installed: false, committed: false };
const all = { kind: "steps", copy: true, install: true, startRepository: true, commit: true };

describe("planScaffold", () => {
  it("does everything in a folder that is not there or is empty", () => {
    expect(planScaffold(empty, { install: true })).toEqual(all);
  });

  it("leaves the install out when it is not wanted", () => {
    expect(planScaffold(empty, { install: false })).toEqual({ ...all, install: false });
  });

  it("uses a repository that is already there", () => {
    expect(planScaffold({ ...empty, entries: [".git"] }, { install: true })).toEqual({
      ...all,
      startRepository: false,
    });
  });

  it("refuses a folder that holds anything else", () => {
    expect(planScaffold({ ...empty, entries: [".git", "README.md"] }, { install: true })).toEqual({
      kind: "folder_in_use",
    });
    expect(planScaffold({ ...empty, entries: ["src"] }, { install: false })).toEqual({
      kind: "folder_in_use",
    });
  });

  it("on a second run does only what is left", () => {
    const copied = { ...empty, entries: [".plumbwell", "package.json", "src"], copied: true };
    expect(planScaffold(copied, { install: true })).toEqual({ ...all, copy: false });
    expect(planScaffold({ ...copied, installed: true }, { install: true })).toEqual({
      ...all,
      copy: false,
      install: false,
    });
    expect(
      planScaffold(
        { ...copied, entries: [...copied.entries, ".git"], installed: true, committed: true },
        { install: true },
      ),
    ).toEqual({
      kind: "steps",
      copy: false,
      install: false,
      startRepository: false,
      commit: false,
    });
  });
});
