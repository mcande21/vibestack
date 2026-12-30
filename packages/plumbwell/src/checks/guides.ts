// The `guides` check: `plumbwell guides check`, run beside the others.
import { guideProblems } from "../guides/rules.js";
import type { Check, CheckInput } from "./check.js";

async function run(input: CheckInput) {
  const problems = await guideProblems({ files: input.files, read: input.read });
  // A file that was removed can make any guide wrong, so with --files the guides' own faults are
  // given only when a guide or a record is among them.
  const asked = input.only === undefined || [...input.only].some((path) => /\.md$/.test(path));
  return {
    failures: asked
      ? problems.map(({ path, problem, fix }) => ({ where: { path }, what: problem, fix }))
      : [],
  };
}

export const guides: Check = {
  name: "guides",
  rules: [],
  fast: true,
  bypassable: true,
  run,
};
