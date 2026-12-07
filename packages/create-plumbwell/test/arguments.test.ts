import { describe, expect, it } from "vitest";
import { commandLine, parseArguments } from "../src/arguments.js";

const none = {
  name: undefined,
  json: false,
  here: false,
  install: true,
  help: false,
  version: false,
  unknownOption: undefined,
};

describe("parseArguments", () => {
  it("reads nothing from nothing", () => {
    expect(parseArguments([])).toEqual(none);
  });

  it("reads a name and every flag, wherever the flags are written", () => {
    expect(parseArguments(["--json", "my-app", "--here", "--no-install"])).toEqual({
      ...none,
      name: "my-app",
      json: true,
      here: true,
      install: false,
    });
  });

  it("reads several words as one name", () => {
    expect(parseArguments(["My", "Shop"]).name).toBe("My Shop");
  });

  it("reads the short forms of help and version", () => {
    expect(parseArguments(["-h"]).help).toBe(true);
    expect(parseArguments(["-v"]).version).toBe(true);
  });

  it("keeps the first option it does not know, as written", () => {
    expect(parseArguments(["my-app", "--nope", "-x"]).unknownOption).toBe("--nope");
    expect(parseArguments(["-x"]).unknownOption).toBe("-x");
  });
});

describe("commandLine", () => {
  it("writes the command to run again", () => {
    expect(commandLine({ folder: "my-app", json: false, here: false, install: true })).toBe(
      "npx create-plumbwell my-app",
    );
    expect(commandLine({ folder: "shop", json: true, here: true, install: false })).toBe(
      "npx create-plumbwell shop --here --no-install --json",
    );
    expect(commandLine({ folder: undefined, json: false, here: false, install: true })).toBe(
      "npx create-plumbwell",
    );
  });
});
