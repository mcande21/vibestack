// The registry of doctor's checks: one line per check, and nothing else.
// A change that adds a check writes it under src/doctor/checks and adds its line here.
// The order of the lines is the order of the checklist where `needs` does not say otherwise.
import type { CheckResult, Context } from "./check.js";
import { gitInstalled, nodeVersion, packageManager, plumbwellProject } from "./checks/machine.js";
import { envFilesIgnored, noSecretUnderPublicName } from "./checks/safety.js";

export const GROUPS = [
  "machine",
  "accounts",
  "cloud",
  "wiring",
  "database",
  "agent",
  "safety",
] as const;
export type Group = (typeof GROUPS)[number];

export interface Check {
  /** snake_case and stable: agents and `--only` name a check by it. */
  id: string;
  group: Group;
  /** Plain words for the checklist, said as the thing that should be true. */
  label: string;
  /** Ids of the checks that must be `ok` before this one is run. */
  needs: string[];
  /** True when the check reaches the network. `--quick` skips it. */
  network: boolean;
  run(context: Context): Promise<CheckResult>;
}

export const CHECKS: readonly Check[] = [
  nodeVersion,
  gitInstalled,
  plumbwellProject,
  packageManager,
  envFilesIgnored,
  noSecretUnderPublicName,
];
