// The results create-plumbwell gives: the three of the shared contract (src/contract/result.ts),
// with the extra keys its failures carry.
import type { FailedResult, Result } from "./contract/result.js";

/** One thing the machine is missing. */
export interface Finding {
  code: "node_too_old" | "git_missing" | "git_identity";
  /** One plain sentence: what is missing and how to fix it. */
  say: string;
  /** Where to install it, when there is such a place. */
  url?: string;
}

export interface ScaffoldFailure extends FailedResult {
  /** The link the person needs, where there is one. */
  url?: string | undefined;
  /** Everything the machine is missing, in the order to fix it. `say` is the first. */
  missing?: Finding[];
  /** The last lines the failed program printed, for the agent. Never the message to the person. */
  detail?: string;
}

export type ScaffoldResult = Result | ScaffoldFailure;
