import { describe, expect, it } from "vitest";
import {
  checkFolders,
  checkRoadmap,
  longestChain,
  renderIssue,
  renderPlan,
  unblocks,
  waves,
} from "./rules.mjs";

const item = (name, needs = [], extra = {}) => ({
  name,
  kind: "change",
  track: "commands",
  title: `Title of ${name}`,
  summary: "A summary.",
  source: "Spec 5.1",
  requirements: [],
  capabilities: [name],
  needs,
  touches: ["packages"],
  ...extra,
});
const roadmap = (items) => ({
  repository: "owner/repo",
  phase: "Phase 1",
  tracks: { commands: "The commands" },
  items,
});

describe("checkRoadmap", () => {
  it("accepts a valid roadmap", () => {
    expect(checkRoadmap(roadmap([item("a"), item("b", ["a"])]))).toEqual([]);
  });
  it("reports a need that is not in the roadmap", () => {
    expect(checkRoadmap(roadmap([item("a", ["zz"])]))[0]).toContain('needs "zz"');
  });
  it("reports a circle", () => {
    expect(checkRoadmap(roadmap([item("a", ["b"]), item("b", ["a"])]))[0]).toContain("circle");
  });
  it("reports a requirement built twice", () => {
    const twice = [
      item("a", [], { requirements: ["FR-SCAF-001"] }),
      item("b", [], { requirements: ["FR-SCAF-001"] }),
    ];
    expect(checkRoadmap(roadmap(twice))[0]).toContain('already built by "a"');
  });
  it("reports a capability created twice, a bad name and a change with no capability", () => {
    expect(checkRoadmap(roadmap([item("a"), item("b", [], { capabilities: ["a"] })]))[0]).toContain(
      "already created",
    );
    expect(checkRoadmap(roadmap([item("Bad Name")]))[0]).toContain("lower-case");
    expect(checkRoadmap(roadmap([item("a", [], { capabilities: [] })]))[0]).toContain(
      "at least one capability",
    );
  });
});

describe("waves", () => {
  const items = [item("a"), item("b", ["a"]), item("c", ["a"]), item("d", ["b", "c"]), item("e")];
  it("puts an item one wave after the latest thing it needs", () => {
    expect(Object.fromEntries(waves(items))).toEqual({ a: 0, b: 1, c: 1, d: 2, e: 0 });
  });
  it("lists what an item unblocks, and the longest chain", () => {
    expect(unblocks(items).get("a")).toEqual(["b", "c"]);
    expect(longestChain(items)).toEqual(["a", "b", "d"]);
  });
});

describe("checkFolders", () => {
  it("reports a missing folder and a folder the roadmap does not list", () => {
    const problems = checkFolders(roadmap([item("a"), item("b")]), new Set(["a", "x"]), new Set());
    expect(problems).toHaveLength(2);
    expect(problems[0]).toContain("openspec/changes/b");
    expect(problems[1]).toContain("openspec/changes/x");
  });
  it("counts an archived change as present", () => {
    expect(checkFolders(roadmap([item("a")]), new Set(), new Set(["a"]))).toEqual([]);
  });
});

describe("rendering", () => {
  const plan = roadmap([item("a", [], { issue: 7 }), item("b", ["a"])]);
  it("writes a wave table and the graph", () => {
    const text = renderPlan(plan, new Set(["a"]));
    expect(text).toContain("## Wave 1");
    expect(text).toContain("`a` (done) | [#7](https://github.com/owner/repo/issues/7)");
    expect(text).toContain("  a --> b");
  });
  it("names the issues an item needs", () => {
    expect(renderIssue(plan, plan.items[1])).toContain("- #7 `a`");
  });
});
