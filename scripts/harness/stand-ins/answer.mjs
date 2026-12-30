// Answers as `supabase`, `vercel` or `gh` from recordings, for the command loop. The small
// programs in stand-ins/bin start it; a test puts that folder first on the path.
//   PLUMBWELL_TEST_RECORDING  the recordings to answer from, separated by commas: "gh/signed-out"
//   PLUMBWELL_TEST_CALLS      a file each call is added to, one JSON list on a line
// With no recorded answer it exits 97 and says so. It never invents one.
import { appendFileSync } from "node:fs";
import { answerFrom, loadRecording, noAnswer } from "../recordings.mjs";

const NO_ANSWER = 97;
const [program = "", ...args] = process.argv.slice(2);
const names = (process.env.PLUMBWELL_TEST_RECORDING ?? "").split(",").filter(Boolean);
const log = process.env.PLUMBWELL_TEST_CALLS;
if (log) appendFileSync(log, `${JSON.stringify([program, ...args])}\n`);

const call = names
  .map(loadRecording)
  .map((recording) => answerFrom(recording, program, args))
  .find((answer) => answer !== undefined);
if (call === undefined) {
  process.stderr.write(`${noAnswer(program, args)}\n`);
  process.exitCode = NO_ANSWER;
} else {
  process.stdout.write(call.stdout);
  process.stderr.write(call.stderr);
  process.exitCode = call.exit_code;
}
