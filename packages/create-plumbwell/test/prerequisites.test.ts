import { describe, expect, it } from "vitest";
import { GIT_URL, NODE_URL } from "../src/messages.js";
import {
  findMissing,
  isNewEnough,
  type MachineFacts,
  NODE_NEEDED,
  resultOfFindings,
} from "../src/prerequisites.js";

const ready: MachineFacts = {
  nodeVersion: `v${NODE_NEEDED}`,
  gitFound: true,
  gitName: "Ada",
  gitEmail: "ada@example.com",
};
const AGAIN = "npx create-plumbwell my-app";

describe("findMissing", () => {
  it("finds nothing on a ready machine", () => {
    expect(findMissing(ready)).toEqual([]);
  });

  it("names the version found, the version needed and the link when Node.js is old", () => {
    const [finding, ...others] = findMissing({ ...ready, nodeVersion: "v20.9.0" });
    expect(others).toEqual([]);
    expect(finding).toEqual({
      code: "node_too_old",
      say: `This computer has Node.js 20.9.0 and the app needs ${NODE_NEEDED} or later. Install the current version from ${NODE_URL} and run the command again.`,
      url: NODE_URL,
    });
  });

  it("gives the install link when Git is missing, and does not ask about its identity", () => {
    const findings = findMissing({
      ...ready,
      gitFound: false,
      gitName: undefined,
      gitEmail: undefined,
    });
    expect(findings).toEqual([
      {
        code: "git_missing",
        say: `Git, the program that keeps the app's history, is not installed. Install it from ${GIT_URL} and run the command again.`,
        url: GIT_URL,
      },
    ]);
  });

  it.each([
    ["no name", { gitName: undefined }],
    ["no email address", { gitEmail: undefined }],
    ["a blank name", { gitName: "  " }],
  ])("finds a missing identity with %s", (_label, change) => {
    const findings = findMissing({ ...ready, ...change });
    expect(findings.map((finding) => finding.code)).toEqual(["git_identity"]);
    expect(findings[0]?.say).toContain("git config --global user.name");
    expect(findings[0]?.say).toContain("git config --global user.email");
  });

  it("orders the findings: Node.js, then Git, then the identity", () => {
    const old = { ...ready, nodeVersion: "v18.20.0" };
    expect(findMissing({ ...old, gitFound: false }).map((finding) => finding.code)).toEqual([
      "node_too_old",
      "git_missing",
    ]);
    expect(findMissing({ ...old, gitEmail: undefined }).map((finding) => finding.code)).toEqual([
      "node_too_old",
      "git_identity",
    ]);
  });
});

describe("resultOfFindings", () => {
  it("is nothing when nothing is missing", () => {
    expect(resultOfFindings([], AGAIN)).toBeUndefined();
  });

  it("is the human-action payload for a missing identity alone", () => {
    const findings = findMissing({ ...ready, gitName: undefined });
    expect(resultOfFindings(findings, AGAIN)).toEqual({
      status: "human_action_required",
      step: "git_identity",
      say: findings[0]?.say,
      // biome-ignore lint/suspicious/noThenProperty: the contract names this key, and its value is text.
      then: AGAIN,
      verify: "git config user.email",
    });
  });

  it("is a failure that says the first finding and lists them all", () => {
    const findings = findMissing({ ...ready, nodeVersion: "v18.0.0", gitFound: false });
    expect(resultOfFindings(findings, AGAIN)).toEqual({
      status: "failed",
      code: "node_too_old",
      say: findings[0]?.say,
      url: NODE_URL,
      missing: findings,
    });
  });
});

describe("isNewEnough", () => {
  it.each([
    ["v22.20.0", true],
    ["22.20.1", true],
    ["v22.21.0", true],
    ["v24.0.0", true],
    ["v22.19.9", false],
    ["v9.99.99", false],
    ["v22.20.0-nightly", true],
    ["unknown", false],
    ["", false],
  ])("%s -> %s", (found, expected) => {
    expect(isNewEnough(found, "22.20.0")).toBe(expected);
  });
});
