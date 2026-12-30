// Runs a built command the way an agent does: with no terminal, and with a time limit.
import { spawn } from "node:child_process";

/**
 * @typedef {{ code: number | null, timedOut: boolean, stdout: string, stderr: string }} Outcome
 */

/**
 * `closed` gives the command the end of input at once. `silent` keeps the input open and sends
 * nothing. They fail differently: only `silent` catches a command that waits for an answer.
 * @param {string} command
 * @param {readonly string[]} args
 * @param {{
 *   input: "closed" | "silent",
 *   cwd: string,
 *   env?: Record<string, string | undefined>,  added to this process's own settings
 *   timeoutMs?: number,
 * }} options
 * @returns {Promise<Outcome>}
 */
export function runWithNoTerminal(command, args, options) {
  // A process group of its own: no terminal to reach by another way, and the limit ends
  // everything the command started. Windows has no such group; there only the command is ended.
  const grouped = process.platform !== "win32";
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: { ...process.env, ...options.env },
      stdio: [options.input === "silent" ? "pipe" : "ignore", "pipe", "pipe"],
      detached: grouped,
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (grouped && child.pid !== undefined) process.kill(-child.pid, "SIGKILL");
        else child.kill("SIGKILL");
      } catch {
        // It ended in the same moment.
      }
    }, options.timeoutMs ?? 10_000);
    child.stdout?.setEncoding("utf8").on("data", (text) => {
      stdout += text;
    });
    child.stderr?.setEncoding("utf8").on("data", (text) => {
      stderr += text;
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      child.stdin?.destroy();
      resolve({ code, timedOut, stdout, stderr });
    });
  });
}
