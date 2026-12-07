// What the machine must have before anything is copied: a new enough Node.js, Git, and a name
// and email address for Git to commit with. Pure: the edge reads the facts, this decides.
import { failed, humanAction } from "./contract/result.js";
import { GIT_URL, gitIdentity, gitMissing, NODE_URL, nodeTooOld } from "./messages.js";
import type { Finding, ScaffoldResult } from "./outcome.js";

/** The oldest Node.js the app runs on. The same as `engines` in this package and the template's tools. */
export const NODE_NEEDED = "22.20.0";

export interface MachineFacts {
  /** As `process.version` gives it: "v22.20.0". */
  nodeVersion: string;
  gitFound: boolean;
  /** Git's `user.name` and `user.email`. Undefined when not set, or when Git was not found. */
  gitName: string | undefined;
  gitEmail: string | undefined;
}

/** Everything missing, in the order to fix it: Node.js, then Git, then Git's identity. */
export function findMissing(facts: MachineFacts): Finding[] {
  const findings: Finding[] = [];
  if (!isNewEnough(facts.nodeVersion, NODE_NEEDED)) {
    findings.push({
      code: "node_too_old",
      say: nodeTooOld(facts.nodeVersion.replace(/^v/, ""), NODE_NEEDED),
      url: NODE_URL,
    });
  }
  if (!facts.gitFound) {
    findings.push({ code: "git_missing", say: gitMissing(), url: GIT_URL });
  } else if (isBlank(facts.gitName) || isBlank(facts.gitEmail)) {
    findings.push({ code: "git_identity", say: gitIdentity() });
  }
  return findings;
}

/**
 * The result for a machine that is missing something: the first finding is the message, and all
 * of them are listed. A missing identity alone is a step for the person (exit 10); it is never
 * invented. Undefined when nothing is missing.
 */
export function resultOfFindings(findings: Finding[], again: string): ScaffoldResult | undefined {
  const first = findings[0];
  if (first === undefined) return undefined;
  if (first.code === "git_identity") {
    return humanAction({
      step: "git_identity",
      say: first.say,
      thenRun: again,
      verify: "git config user.email",
    });
  }
  return { ...failed(first.code, first.say), url: first.url, missing: findings };
}

/** False when the version cannot be read: what cannot be known is not assumed to be good. */
export function isNewEnough(found: string, needed: string): boolean {
  const have = numbersOf(found);
  const want = numbersOf(needed);
  if (have === undefined || want === undefined) return false;
  for (let index = 0; index < 3; index += 1) {
    const difference = (have[index] ?? 0) - (want[index] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return true;
}

function numbersOf(version: string): number[] | undefined {
  const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(version.trim());
  return match === null ? undefined : match.slice(1, 4).map(Number);
}

function isBlank(value: string | undefined): boolean {
  return value === undefined || value.trim() === "";
}
