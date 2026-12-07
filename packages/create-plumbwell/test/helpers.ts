import type { AppName } from "../src/app-name.js";
import type { Io } from "../src/contract/io.js";
import type { ProgramOutcome, ProgramRequest } from "../src/programs.js";
import type { System } from "../src/system.js";

/** An Io that keeps what was written, one entry per line written. */
export function capture(isTerminal = false, env: Io["env"] = {}) {
  const out: string[] = [];
  const err: string[] = [];
  const io: Io = {
    stdout: (text) => {
      out.push(text);
    },
    stderr: (text) => {
      err.push(text);
    },
    isTerminal,
    env,
  };
  return { io, out, err };
}

export const CWD = "/work";

export interface Machine {
  nodeVersion?: string;
  gitFound?: boolean;
  gitName?: string;
  gitEmail?: string;
  /** Paths that exist, with "/" between names. A folder is listed by its files. */
  files?: string[];
  /** The marker file is in a commit. */
  committed?: boolean;
  /** What `npm install` and `git commit` give. They succeed when left out. */
  install?: ProgramOutcome;
  commit?: ProgramOutcome;
  /** What the person types at each question. */
  answers?: string[];
  cwd?: string;
}

const fine: ProgramOutcome = { status: "exited", code: 0, stdout: "", stderr: "" };
const no: ProgramOutcome = { status: "exited", code: 1, stdout: "", stderr: "" };
const said = (stdout: string | undefined): ProgramOutcome =>
  stdout === undefined ? no : { ...fine, stdout: `${stdout}\n` };

/** A stand-in machine that starts no program and writes no file. It keeps what it was asked. */
export function machine(setup: Machine = {}) {
  const files = new Set(setup.files ?? []);
  const ran: string[] = [];
  const copied: Array<{ target: string; name: AppName }> = [];
  const questions: string[] = [];
  const answers = [...(setup.answers ?? [])];
  const cwd = setup.cwd ?? CWD;

  const answerOf = (request: ProgramRequest): ProgramOutcome => {
    const line = [request.program, ...request.args].join(" ");
    if (request.program === "git" && setup.gitFound === false) return { status: "not_found" };
    if (line === "git --version") return said("git version 2.43.0");
    if (line === "git config --get user.name") return said(setup.gitName);
    if (line === "git config --get user.email") return said(setup.gitEmail);
    if (line.startsWith("git cat-file")) return setup.committed === true ? fine : no;
    if (line.startsWith("git init")) {
      files.add(`${request.cwd}/.git/HEAD`);
      return fine;
    }
    if (line.startsWith("git commit")) return setup.commit ?? fine;
    if (line.startsWith("npm install")) {
      const outcome = setup.install ?? fine;
      if (outcome.status === "exited" && outcome.code === 0) {
        files.add(`${request.cwd}/node_modules/.package-lock.json`);
      }
      return outcome;
    }
    return fine;
  };

  const system: System = {
    cwd,
    nodeVersion: setup.nodeVersion ?? "v22.20.0",
    run: async (request) => {
      ran.push([request.program, ...request.args].join(" "));
      return answerOf(request);
    },
    ask: async (question) => {
      questions.push(question);
      return answers.shift() ?? "";
    },
    list: (folder) => {
      const names = new Set<string>();
      for (const file of files) {
        if (file.startsWith(`${folder}/`)) {
          names.add(file.slice(folder.length + 1).split("/")[0] ?? "");
        }
      }
      return names.size === 0 ? undefined : [...names];
    },
    exists: (path) => files.has(path),
    copyTemplate: (target, name) => {
      copied.push({ target, name });
      files.add(`${target}/package.json`);
      files.add(`${target}/.plumbwell/project.json`);
    },
    close: () => {},
  };
  return { system, ran, copied, questions, files };
}

/** A machine that has everything the scaffold needs. */
export function readyMachine(setup: Machine = {}) {
  return machine({ gitName: "Ada", gitEmail: "ada@example.com", ...setup });
}
