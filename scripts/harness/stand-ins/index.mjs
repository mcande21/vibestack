// The settings that put the stand-in programs in front of the real ones.
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const STAND_INS = join(dirname(fileURLToPath(import.meta.url)), "bin");

/**
 * @param {readonly string[]} recordings names, as in "supabase/signed-out"
 * @param {string} [callsFile] where each call is written down
 * @returns {Record<string, string>}
 */
export function standInSettings(recordings, callsFile) {
  return {
    PATH: [STAND_INS, process.env.PATH ?? ""].join(delimiter),
    PLUMBWELL_TEST_RECORDING: recordings.join(","),
    ...(callsFile === undefined ? {} : { PLUMBWELL_TEST_CALLS: callsFile }),
  };
}
