import { test } from "node:test";
import assert from "node:assert/strict";
import { confidence, groupByDependency, loopTrace, loopStates, type LoopScenario } from "./sim.ts";

test("independent tools form one parallel group", () => {
  const g = groupByDependency([{ id: "a", name: "read_file" }, { id: "b", name: "read_file" }, { id: "c", name: "list_files" }]);
  assert.deepEqual(g.map((x) => x.map((t) => t.id)), [["a", "b", "c"]]);
});

test("a tool referencing another tool's id waits for a later group", () => {
  const g = groupByDependency([{ id: "a", name: "write_file" }, { id: "b", name: "run_command", dependsOn: ["a"] }]);
  assert.deepEqual(g.map((x) => x.map((t) => t.id)), [["a"], ["b"]]);
});

test("mixed batch: independents together, dependents after", () => {
  const g = groupByDependency([
    { id: "a", name: "read_file" }, { id: "b", name: "read_file" },
    { id: "c", name: "run_command", dependsOn: ["a", "b"] },
  ]);
  assert.deepEqual(g.map((x) => x.map((t) => t.id)), [["a", "b"], ["c"]]);
});

test("a dependency cycle still terminates, one tool at a time", () => {
  const g = groupByDependency([{ id: "a", name: "x", dependsOn: ["b"] }, { id: "b", name: "y", dependsOn: ["a"] }]);
  assert.equal(g.flat().length, 2);
});

test("empty input gives no groups", () => assert.deepEqual(groupByDependency([]), []));

const allPass = { verificationPassed: true, testsPassed: true, agentCompleted: true, hasChanges: true, judgeScore: null };

test("all factors pass without judge scores 0.95 and is high", () => {
  const r = confidence(allPass);
  assert.equal(r.score.toFixed(2), "0.95");
  assert.equal(r.high, true);
});

test("perfect judge score reaches 1.0", () => {
  assert.equal(confidence({ ...allPass, judgeScore: 1 }).score, 1);
});

test("failed verification is low even if other factors pass", () => {
  const r = confidence({ ...allPass, verificationPassed: false, testsPassed: false });
  assert.equal(r.high, false);
});

test("no file changes is low regardless of score", () => {
  assert.equal(confidence({ ...allPass, hasChanges: false }).high, false);
});

test("incomplete agent is low", () => {
  assert.equal(confidence({ ...allPass, agentCompleted: false }).high, false);
});

test("score below threshold is low even when hard gates pass", () => {
  assert.equal(confidence({ ...allPass, judgeScore: 0 }, 0.99).high, false);
});

const scenarios: LoopScenario[] = ["happy", "retry", "iterations", "budget"];

test("every scenario step references a known state", () => {
  const ids = new Set(loopStates.map((s) => s.id));
  for (const sc of scenarios) for (const step of loopTrace(sc)) assert.ok(ids.has(step.state), `${sc}: ${step.state}`);
});

test("happy and retry end in done; iterations and budget end in partial", () => {
  assert.equal(loopTrace("happy").at(-1)?.state, "done");
  assert.equal(loopTrace("retry").at(-1)?.state, "done");
  assert.equal(loopTrace("iterations").at(-1)?.state, "partial");
  assert.equal(loopTrace("budget").at(-1)?.state, "partial");
});

test("retry scenario shows a blocked repeat", () => {
  assert.ok(loopTrace("retry").some((s) => /blocked/i.test(s.note)));
});

test("every step has a non-empty note", () => {
  for (const sc of scenarios) for (const s of loopTrace(sc)) assert.ok(s.note.trim().length > 0);
});
