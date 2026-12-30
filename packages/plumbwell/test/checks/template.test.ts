// The template a person receives passes every check, and every rule that names a check has one.
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { CHECKS } from "../../src/checks/registry.js";
import { templateApp } from "./template.js";

it.each(CHECKS.map((check) => [check.name, check] as const))(
  "the template passes the check %s",
  async (_name, check) => {
    expect(await check.run(templateApp())).toEqual({ failures: [] });
  },
);

it("each rule file names the check that holds it, and each check the rules it holds", () => {
  const folder = new URL("../../../../conventions/base/", import.meta.url);
  const named = readdirSync(folder).flatMap((file) => {
    const text = readFileSync(new URL(file, folder), "utf8");
    const check = /^check: (.*)$/m.exec(text)?.[1];
    return check === undefined || check === "none" ? [] : [`${check}: ${file.replace(".md", "")}`];
  });
  const held = CHECKS.flatMap(({ name, rules }) => rules.map((rule) => `${name}: ${rule}`));
  expect(named.sort()).toEqual(held.sort());
});
