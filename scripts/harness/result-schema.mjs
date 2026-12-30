// Holds the output of a command to the published shape of `--json`
// (packages/plumbwell/schema/result-v1.schema.json; owner's ruling D45).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Ajv2020 } from "ajv/dist/2020.js";
import { ROOT } from "./scratch-app.mjs";

const schema = JSON.parse(
  readFileSync(join(ROOT, "packages/plumbwell/schema/result-v1.schema.json"), "utf8"),
);
const validate = new Ajv2020({ allErrors: true }).compile(schema);

/** @type {Record<string, number>} */
const EXIT_CODES = { ok: 0, failed: 1, human_action_required: 10 };

/**
 * What is wrong with one result and the exit code it came with, one line each.
 * @param {unknown} document
 * @param {number | null} exitCode
 * @returns {string[]}
 */
export function resultProblems(document, exitCode) {
  const problems = validate(document)
    ? []
    : (validate.errors ?? []).map(
        (error) => `${error.instancePath || "the result"} ${error.message}`,
      );
  const status = /** @type {{ status?: string } | null} */ (document)?.status ?? "";
  if (EXIT_CODES[status] !== exitCode) {
    problems.push(`the status "${status}" came with exit code ${exitCode}`);
  }
  return problems;
}
