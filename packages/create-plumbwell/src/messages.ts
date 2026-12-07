// Every sentence create-plumbwell says to a person, in one place. Each is plain: what happened
// and the one thing to do next (docs/conventions.md, section 4). Pure.
import { LONGEST_NAME } from "./app-name.js";

export const NODE_URL = "https://nodejs.org/en/download";
export const GIT_URL = "https://git-scm.com/downloads";
export const NEXT_COMMAND = "npx plumbwell setup";
export const COMMIT_MESSAGE = "Start the app from the Plumbwell template";
export const EXAMPLE = "npx create-plumbwell my-app";

export const ASK_NAME = "What should your app be called? ";

export function help(version: string): string {
  return [
    `create-plumbwell v${version}`,
    "",
    "Makes a new app from the Plumbwell template: copies it, installs it and saves the first commit.",
    "",
    "Usage:",
    "  npx create-plumbwell [name] [options]",
    "",
    "Options:",
    "  --here           Make the app in this folder, which must be empty apart from Git's own folder",
    "  --no-install     Copy and commit, but do not install the app's packages",
    "  --json           Print the result as one JSON document",
    "  -h, --help       Show this help",
    "  -v, --version    Show the version",
  ].join("\n");
}

export function unknownOption(option: string): string {
  return `create-plumbwell does not know the option "${option}". Run "npx create-plumbwell --help" to see what it takes.`;
}

export function nameMissing(): string {
  return `The app needs a name and none was given. Run the command again with one, like this: ${EXAMPLE}`;
}

export function nameInvalid(typed: string, here: boolean): string {
  const example = here ? `${EXAMPLE} --here` : EXAMPLE;
  return `"${typed}" cannot be used as the app's name. Choose a name that starts with a letter and has at most ${LONGEST_NAME} characters, like this: ${example}`;
}

export function askAgain(): string {
  return `That name cannot be used. Choose one that starts with a letter and has at most ${LONGEST_NAME} characters.`;
}

export function folderInUse(path: string, here: boolean): string {
  return here
    ? `This folder (${path}) already has files in it, so nothing was written. Run the command in an empty folder, or give a name without --here to make a new one.`
    : `The folder ${path} already has files in it, so nothing was written. Choose another name and run the command again.`;
}

export function nodeTooOld(found: string, needed: string): string {
  return `This computer has Node.js ${found} and the app needs ${needed} or later. Install the current version from ${NODE_URL} and run the command again.`;
}

export function gitMissing(): string {
  return `Git, the program that keeps the app's history, is not installed. Install it from ${GIT_URL} and run the command again.`;
}

export function gitIdentity(): string {
  return 'Git has no name and email address to put on the app\'s saved history. Set yours by running: git config --global user.name "Your Name" and then: git config --global user.email "you@example.com"';
}

export function installFailed(reason: "not_found" | "timed_out" | "failed", again: string): string {
  const what =
    reason === "not_found"
      ? "npm, which installs the app's packages, was not found on this computer"
      : reason === "timed_out"
        ? "installing the app's packages took too long and was stopped"
        : "installing the app's packages did not finish";
  return `The app's files are in place, but ${what}. Check the internet connection and run the same command again; it carries on from where it stopped: ${again}`;
}

export function commitFailed(again: string): string {
  return `The app's files are in place, but Git could not save the first commit. Run the same command again; it carries on from where it stopped: ${again}`;
}

export function done(shown: string, path: string, installed: boolean): string {
  return installed
    ? `Your app "${shown}" is ready in ${path}. Next, in that folder, run: ${NEXT_COMMAND}`
    : `Your app "${shown}" is in ${path}, with its packages not installed yet. Next, in that folder, run: npm install`;
}

export const PROGRESS = {
  copy: "Copying the app's files...",
  install: "Installing the app's packages. This takes a minute or two...",
  commit: "Saving the first commit...",
};
