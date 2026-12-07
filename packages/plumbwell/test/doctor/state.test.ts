import { describe, expect, it } from "vitest";
import {
  mergeStateText,
  parseLocalState,
  parseProjectState,
  readObject,
} from "../../src/doctor/state.js";

describe("the state files", () => {
  it("read a missing or broken file as empty", () => {
    for (const text of [undefined, "", "{ not json", "[1, 2]", '"text"', "null"]) {
      expect(parseProjectState(text)).toEqual({});
      expect(parseLocalState(text)).toEqual({});
      expect(readObject(text)).toBeUndefined();
    }
  });

  it("keep the known keys that have the right shape and leave out the rest", () => {
    expect(parseProjectState('{"template_version":"1.2.3","something_else":true}')).toEqual({
      template_version: "1.2.3",
    });
    expect(parseProjectState('{"template_version":7}')).toEqual({});
    const last = {
      at: "2026-12-07T00:00:00.000Z",
      status: "ok",
      checks: [{ id: "a", status: "ok" }],
    };
    expect(parseLocalState(JSON.stringify({ last_doctor: last, resume: "x" }))).toEqual({
      last_doctor: last,
    });
    expect(parseLocalState('{"last_doctor":{"at":1}}')).toEqual({});
    expect(parseLocalState('{"last_doctor":{"at":"x","status":"ok","checks":[{"id":1}]}}')).toEqual(
      {},
    );
  });

  it("leave a key they do not know in place when writing", () => {
    const text = mergeStateText('{"from_a_later_version":{"a":1},"last_doctor":"old"}', {
      last_doctor: "new",
    });
    expect(JSON.parse(text)).toEqual({ from_a_later_version: { a: 1 }, last_doctor: "new" });
    expect(text.endsWith("\n")).toBe(true);
  });

  it("start a broken file again from empty when writing", () => {
    expect(JSON.parse(mergeStateText("{ not json", { a: 1 }))).toEqual({ a: 1 });
    expect(JSON.parse(mergeStateText(undefined, { a: 1 }))).toEqual({ a: 1 });
  });
});
