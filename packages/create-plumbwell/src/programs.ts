// The one module that runs other programs (docs/conventions.md, section 2). Everything else in
// this package asks it. This module enforces three rules: every run has a time limit, no run
// can wait for an answer, and a program that fails or is missing is a value, never an exception.
import { spawn } from "node:child_process";

export interface ProgramRequest {
  /** The program's plain name: "git", "npm". */
  program: string;
  args: string[];
  /** The folder to run it in. */
  cwd: string;
  timeoutMs: number;
}

export type ProgramOutcome =
  | { status: "exited"; code: number; stdout: string; stderr: string }
  | { status: "not_found" }
  | { status: "timed_out" };

export type RunProgram = (request: ProgramRequest) => Promise<ProgramOutcome>;

/** Programs that npm installs as `.cmd` files on Windows, which cannot be started directly. */
const CMD_PROGRAMS = ["npm", "npx"];
/** The most output kept from one program: the end of it is what explains a failure. */
const MOST_OUTPUT = 200_000;

export interface Spawning {
  command: string;
  args: string[];
  shell: boolean;
}

/**
 * How to start the program on this platform. On Windows a `.cmd` file needs a shell, and a
 * shell must be given one line and no list of arguments (the pair is deprecated since Node
 * 22.15). So the line is built here, and only from arguments that need no quoting.
 */
export function spawningFor(program: string, args: string[], platform: string): Spawning {
  if (platform !== "win32" || !CMD_PROGRAMS.includes(program)) {
    return { command: program, args, shell: false };
  }
  for (const arg of args) {
    if (!/^[A-Za-z0-9=_./:@-]+$/.test(arg)) {
      throw new Error(`An argument for ${program} would need quoting on Windows: ${arg}`);
    }
  }
  return { command: [`${program}.cmd`, ...args].join(" "), args: [], shell: true };
}

/** Makes the function that runs programs with the given settings on the given platform. */
export function programRunner(
  env: Readonly<Record<string, string | undefined>>,
  platform: string,
): RunProgram {
  return (request) =>
    new Promise((resolve) => {
      const how = spawningFor(request.program, request.args, platform);
      const child = spawn(how.command, how.args, {
        cwd: request.cwd,
        // Git must fail, not ask, when it wants a password.
        env: { ...env, GIT_TERMINAL_PROMPT: "0" },
        shell: how.shell,
        // No input: a program that asks a question gets the end of input, not a wait.
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      });
      let stdout = "";
      let stderr = "";
      let settled = false;
      const settle = (outcome: ProgramOutcome) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(outcome);
      };
      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        settle({ status: "timed_out" });
      }, request.timeoutMs);
      child.stdout.on("data", (chunk: Buffer) => {
        stdout = (stdout + chunk.toString("utf8")).slice(-MOST_OUTPUT);
      });
      child.stderr.on("data", (chunk: Buffer) => {
        stderr = (stderr + chunk.toString("utf8")).slice(-MOST_OUTPUT);
      });
      child.on("error", () => settle({ status: "not_found" }));
      // A program stopped by a signal has no code; that is a failure like any other.
      child.on("close", (code) => settle({ status: "exited", code: code ?? 1, stdout, stderr }));
    });
}
