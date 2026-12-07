// The machine group: what must be true of the computer before anything else is worth checking.
// Each check is a pure decision over values its `run` reads through the Context.
import {
  type CheckResult,
  okCheck,
  type ProgramOutcome,
  todoAuto,
  todoHuman,
  warn,
} from "../check.js";
import type { Check } from "../registry.js";
import { PROJECT_STATE_PATH, readObject } from "../state.js";

/** The oldest Node the app and its tools are built for: the same as this package's `engines`. */
export const OLDEST_NODE = [22, 20, 0] as const;
const OLDEST_NODE_TEXT = OLDEST_NODE.join(".");
const NODE_URL = "https://nodejs.org/en/download";
const GIT_URL = "https://git-scm.com/downloads";

/** The lock file each package manager writes. The one found says which manager the app uses. */
export const LOCK_FILES: Readonly<Record<string, string>> = {
  "package-lock.json": "npm",
  "pnpm-lock.yaml": "pnpm",
  "yarn.lock": "yarn",
  "bun.lock": "bun",
  "bun.lockb": "bun",
};

/** `node --version` prints "v22.20.0". Undefined when the text is not a version. */
export function parseVersion(text: string): [number, number, number] | undefined {
  const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(text.trim());
  if (match === null) return undefined;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function decideNodeVersion(outcome: ProgramOutcome): CheckResult {
  if (!outcome.ran) {
    return todoHuman(
      "node_version",
      `Node could not be started here. Install Node ${OLDEST_NODE_TEXT} or later from the link.`,
      NODE_URL,
    );
  }
  const found = parseVersion(outcome.stdout);
  if (found === undefined) {
    return warn(
      'It is not known which Node is installed, because "node --version" did not print a version.',
      "node --version",
    );
  }
  for (let part = 0; part < 3; part += 1) {
    const have = found[part] ?? 0;
    const want = OLDEST_NODE[part] ?? 0;
    if (have > want) break;
    if (have < want) {
      return todoHuman(
        "node_version",
        `Node ${found.join(".")} is installed, and this app needs ${OLDEST_NODE_TEXT} or later. Install a newer Node from the link.`,
        NODE_URL,
      );
    }
  }
  return okCheck(`Node ${found.join(".")} is installed.`);
}

export function decideGitInstalled(outcome: ProgramOutcome): CheckResult {
  if (outcome.ran && outcome.code === 0) return okCheck("Git is installed.");
  return todoHuman(
    "git_installed",
    "Git is not installed here, and the app's history and releases need it. Install Git from the link.",
    GIT_URL,
  );
}

/** `found` is whether a project file was found here or above; `text` is what it holds. */
export function decidePlumbwellProject(found: boolean, text: string | undefined): CheckResult {
  if (!found) {
    return todoAuto(
      'This folder is not a Plumbwell app. Run "npx create-plumbwell --assess" to see how to make one here.',
      "npx create-plumbwell --assess",
    );
  }
  if (readObject(text) === undefined) {
    return warn(
      `This looks like a Plumbwell app, but ${PROJECT_STATE_PATH} cannot be read. Bring it back from Git.`,
      `git checkout -- ${PROJECT_STATE_PATH}`,
    );
  }
  return okCheck("This is a Plumbwell app.");
}

/** `names` are the files in the app's folder; `installed` says whether a manager can be started. */
export function decidePackageManager(
  names: readonly string[],
  installed: (manager: string) => boolean,
): CheckResult {
  const managers = [
    ...new Set(names.flatMap((name) => (LOCK_FILES[name] === undefined ? [] : [LOCK_FILES[name]]))),
  ];
  const [manager, another] = managers;
  if (manager === undefined) {
    return warn(
      "It is not known which package manager this app uses, because it has no lock file. Installing its packages writes one.",
      "npm install",
    );
  }
  if (another !== undefined) {
    return warn(
      `This app has lock files from ${managers.join(" and ")}. Keep the one you use and delete the other, so that every machine installs the same packages.`,
    );
  }
  if (installed(manager)) return okCheck(`This app uses ${manager}, and it is installed.`);
  if (manager === "npm") {
    return todoHuman(
      "package_manager",
      "This app uses npm, which comes with Node, and it is not installed here. Install Node again from the link.",
      NODE_URL,
    );
  }
  return todoAuto(
    `This app uses ${manager}, and it is not installed here.`,
    `npm install --global ${manager}`,
  );
}

export const nodeVersion: Check = {
  id: "node_version",
  group: "machine",
  label: "Node is recent enough",
  needs: [],
  network: false,
  // The Node that app scripts will get is the one found by name, so that one is asked.
  run: async (context) => decideNodeVersion(await context.runProgram("node", ["--version"])),
};

export const gitInstalled: Check = {
  id: "git_installed",
  group: "machine",
  label: "Git is installed",
  needs: [],
  network: false,
  run: async (context) => decideGitInstalled(await context.runProgram("git", ["--version"])),
};

export const plumbwellProject: Check = {
  id: "plumbwell_project",
  group: "machine",
  label: "This folder is a Plumbwell app",
  needs: [],
  network: false,
  run: async (context) =>
    decidePlumbwellProject(
      context.root !== undefined,
      context.root === undefined ? undefined : await context.readText(PROJECT_STATE_PATH),
    ),
};

export const packageManager: Check = {
  id: "package_manager",
  group: "machine",
  label: "The package manager is installed",
  needs: ["node_version", "plumbwell_project"],
  network: false,
  run: async (context) => {
    const names = await context.listNames();
    const found = new Map<string, boolean>();
    for (const manager of new Set(Object.values(LOCK_FILES))) {
      found.set(manager, await context.isOnPath(manager));
    }
    return decidePackageManager(names, (manager) => found.get(manager) === true);
  },
};
