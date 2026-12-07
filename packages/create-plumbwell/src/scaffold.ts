// Makes the app: checks the machine, then copies, installs and commits, each step only when it
// is not done already. It decides and asks the System to act; it returns a result and prints
// nothing but progress, which goes to standard error.
import { basename, join } from "node:path";
import { type AppName, checkAppName } from "./app-name.js";
import { commandLine } from "./arguments.js";
import type { Io } from "./contract/io.js";
import { failed, ok } from "./contract/result.js";
import {
  ASK_NAME,
  askAgain,
  COMMIT_MESSAGE,
  commitFailed,
  done,
  folderInUse,
  installFailed,
  NEXT_COMMAND,
  nameInvalid,
  nameMissing,
  PROGRESS,
} from "./messages.js";
import type { ScaffoldFailure, ScaffoldResult } from "./outcome.js";
import { type FolderFacts, MARKER, planScaffold } from "./plan.js";
import { findMissing, type MachineFacts, resultOfFindings } from "./prerequisites.js";
import type { ProgramOutcome } from "./programs.js";
import type { System } from "./system.js";

export interface ScaffoldRequest {
  /** The name as typed, when one was given. */
  name: string | undefined;
  json: boolean;
  here: boolean;
  install: boolean;
}

const GIT_TIME_LIMIT = 60_000;
const INSTALL_TIME_LIMIT = 15 * 60_000;
const TIMES_TO_ASK = 3;
const LINES_OF_DETAIL = 20;

export async function scaffold(
  request: ScaffoldRequest,
  io: Io,
  system: System,
): Promise<ScaffoldResult> {
  const named = await nameFor(request, io, system);
  if ("status" in named) return named;
  const again = commandLine({ ...request, folder: named.folder });

  // The machine is checked before anything is written.
  const missing = resultOfFindings(findMissing(await machineFacts(system)), again);
  if (missing !== undefined) return missing;

  const target = request.here ? system.cwd : join(system.cwd, named.folder);
  const git = (...args: string[]) =>
    system.run({ program: "git", args, cwd: target, timeoutMs: GIT_TIME_LIMIT });

  const plan = planScaffold(await folderFacts(target, system, git), request);
  if (plan.kind === "folder_in_use") {
    return failed("folder_in_use", folderInUse(target, request.here));
  }

  if (plan.copy) {
    io.stderr(PROGRESS.copy);
    system.copyTemplate(target, named);
  }

  if (plan.install) {
    io.stderr(PROGRESS.install);
    const install = await system.run({
      program: "npm",
      args: ["install", "--no-audit", "--no-fund"],
      cwd: target,
      timeoutMs: INSTALL_TIME_LIMIT,
    });
    if (!succeeded(install)) {
      const reason = install.status === "exited" ? "failed" : install.status;
      return withDetail(failed("install_failed", installFailed(reason, again)), install);
    }
  }

  if (plan.commit) {
    io.stderr(PROGRESS.commit);
    const steps = [
      ...(plan.startRepository ? [["init", "--initial-branch=main"]] : []),
      ["add", "--all"],
      ["commit", "--message", COMMIT_MESSAGE],
    ];
    for (const args of steps) {
      const step = await git(...args);
      if (!succeeded(step)) {
        return withDetail(failed("commit_failed", commitFailed(again)), step);
      }
    }
  }

  const installed = system.exists(join(target, ...INSTALLED.split("/")));
  return ok({
    say: done(named.shown, target, installed),
    path: target,
    name: named.folder,
    installed,
    committed: true,
    next: installed ? NEXT_COMMAND : "npm install",
  });
}

/** npm writes this file when an install has finished. */
const INSTALLED = "node_modules/.package-lock.json";

/** The name from the arguments, from the folder with --here, or from the person; else a failure. */
async function nameFor(
  request: ScaffoldRequest,
  io: Io,
  system: System,
): Promise<AppName | ScaffoldResult> {
  const given = request.name ?? (request.here ? basename(system.cwd) : undefined);
  if (given !== undefined) {
    const check = checkAppName(given);
    return check.ok ? check.name : failed("name_invalid", nameInvalid(given, request.here));
  }
  // Never ask where nobody can answer.
  if (!io.isTerminal) return failed("name_missing", nameMissing());
  for (let asked = 0; asked < TIMES_TO_ASK; asked += 1) {
    const check = checkAppName(await system.ask(ASK_NAME));
    if (check.ok) return check.name;
    io.stderr(askAgain());
  }
  return failed("name_missing", nameMissing());
}

async function machineFacts(system: System): Promise<MachineFacts> {
  const git = (...args: string[]) =>
    system.run({ program: "git", args, cwd: system.cwd, timeoutMs: GIT_TIME_LIMIT });
  const gitFound = succeeded(await git("--version"));
  return {
    nodeVersion: system.nodeVersion,
    gitFound,
    gitName: gitFound ? textOf(await git("config", "--get", "user.name")) : undefined,
    gitEmail: gitFound ? textOf(await git("config", "--get", "user.email")) : undefined,
  };
}

async function folderFacts(
  target: string,
  system: System,
  git: (...args: string[]) => Promise<ProgramOutcome>,
): Promise<FolderFacts> {
  const entries = system.list(target) ?? [];
  const copied = system.exists(join(target, ...MARKER.split("/")));
  return {
    entries,
    copied,
    installed: system.exists(join(target, ...INSTALLED.split("/"))),
    // Asked only of a repository that is the app's own: Git would otherwise answer for a
    // repository further up.
    committed:
      copied &&
      entries.includes(".git") &&
      succeeded(await git("cat-file", "-e", `HEAD:${MARKER}`)),
  };
}

function succeeded(outcome: ProgramOutcome): boolean {
  return outcome.status === "exited" && outcome.code === 0;
}

function textOf(outcome: ProgramOutcome): string | undefined {
  return outcome.status === "exited" && outcome.code === 0 ? outcome.stdout.trim() : undefined;
}

function withDetail(failure: ScaffoldFailure, outcome: ProgramOutcome): ScaffoldFailure {
  if (outcome.status !== "exited") return failure;
  const lines = (outcome.stderr.trim() || outcome.stdout.trim()).split("\n");
  const detail = lines.slice(-LINES_OF_DETAIL).join("\n");
  return detail === "" ? failure : { ...failure, detail };
}
