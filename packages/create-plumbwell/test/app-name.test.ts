import { describe, expect, it } from "vitest";
import { checkAppName, LONGEST_NAME } from "../src/app-name.js";

describe("checkAppName", () => {
  it.each([
    ["my-app", "my-app", "My App"],
    ["shop", "shop", "Shop"],
    ["My Shop", "my-shop", "My Shop"],
    ["  Café   Crème ", "cafe-creme", "Café Crème"],
    ["Bob's Tools!", "bob-s-tools", "Bob's Tools!"],
    ["app2", "app2", "App2"],
    ["My_App", "my-app", "My_App"],
  ])("%s -> folder %s, shown as %s", (typed, folder, shown) => {
    expect(checkAppName(typed)).toEqual({ ok: true, name: { folder, shown } });
  });

  it.each([
    ["", "empty"],
    ["   ", "empty"],
    ["!!!", "empty"],
    ["123", "must_start_with_letter"],
    ["2fast", "must_start_with_letter"],
    ["a".repeat(LONGEST_NAME + 1), "too_long"],
  ])("refuses %j: %s", (typed, reason) => {
    expect(checkAppName(typed)).toEqual({ ok: false, reason });
  });

  it("takes a name of the longest length", () => {
    expect(checkAppName("a".repeat(LONGEST_NAME)).ok).toBe(true);
  });
});
