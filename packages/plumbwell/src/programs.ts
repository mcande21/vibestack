// The one module that runs other programs (docs/conventions.md, section 2). Everything else in
// this package asks it. It enforces three rules: every run has a time limit, no run can wait for
// an answer, and a program that fails or is missing is a value, never an exception.
import { spawn } from "node:child_process";

/** What happened when another program was run. `ran` is false when it could not be started. */
export interface ProgramOutcome {
  ran: boolean;
  /** The program's exit code. Meaningless when `ran` is false. */
  code: number;
  stdout: string;
  /** True when the time limit ended it. `ran` is then false. */
  timed_out?: boolean;
}

export interface ProgramOptions {
  /** The folder to run it in. */
  cwd: string;
  env: Readonly<Record<string, string | undefined>>;
  timeoutMs: number;
}

/** Programs that npm installs as `.cmd` files on Windows, which cannot be started directly. */
const CMD_PROGRAMS = ["npm", "npx"];

/**
 * How to start the program on this platform. On Windows a `.cmd` file needs a shell, which must be
 * given one line, so the line is built only from arguments that need no quoting.
 */
export function startOf(
  name: string,
  args: readonly string[],
  platform: string,
): { command: string; args: string[]; shell: boolean } {
  if (platform !== "win32" || !CMD_PROGRAMS.includes(name)) {
    return { command: name, args: [...args], shell: false };
  }
  for (const arg of args) {
    if (!/^[A-Za-z0-9=_./:@-]+$/.test(arg)) {
      throw new Error(`An argument for ${name} would need quoting on Windows.`);
    }
  }
  return { command: [`${name}.cmd`, ...args].join(" "), args: [], shell: true };
}

export function runProgram(
  name: string,
  args: readonly string[],
  options: ProgramOptions,
): Promise<ProgramOutcome> {
  return new Promise((resolve) => {
    const how = startOf(name, args, process.platform);
    const child = spawn(how.command, how.args, {
      cwd: options.cwd,
      env: { ...options.env, GIT_TERMINAL_PROMPT: "0" },
      shell: how.shell,
      // No input: a program that asks a question gets the end of input, not a wait.
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
    });
    const chunks: Buffer[] = [];
    let settled = false;
    const settle = (outcome: ProgramOutcome) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(outcome);
    };
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      settle({ ran: false, code: -1, stdout: "", timed_out: true });
    }, options.timeoutMs);
    child.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    child.on("error", () => settle({ ran: false, code: -1, stdout: "" }));
    child.on("close", (code) => {
      // A program stopped by a signal has no code: it did not run to its end.
      if (code === null) return settle({ ran: false, code: -1, stdout: "" });
      settle({ ran: true, code, stdout: Buffer.concat(chunks).toString("utf8") });
    });
  });
}
