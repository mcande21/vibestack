// The registry of checks: one line per check, and nothing else. A change that adds a check writes
// it in a file here and adds its line. The order is the order they are run and reported in.
import { accessRules } from "./access-rules.js";
import { boundary } from "./boundary.js";
import { changes } from "./changes.js";
import type { Check } from "./check.js";
import { generated } from "./generated.js";
import { guides } from "./guides.js";
import { imports } from "./imports.js";
import { secrets } from "./secrets.js";

export const CHECKS: readonly Check[] = [
  secrets,
  accessRules,
  boundary,
  imports,
  changes,
  generated,
  guides,
];
