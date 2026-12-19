import { test } from "node:test";
import assert from "node:assert/strict";
import { site } from "./site.ts";

function strings(value: unknown, path = "site"): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => strings(v, `${path}.${k}`));
  return [];
}

test("has eight numbered weeks", () => {
  assert.equal(site.weeks.length, 8);
  assert.deepEqual(site.weeks.map((w) => w.n), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test("pipeline has at least six steps", () => {
  assert.ok(site.pipeline.length >= 6);
});

test("no empty strings anywhere", () => {
  for (const [path, s] of strings(site)) assert.ok(s.trim().length > 0, `${path} is empty`);
});

test("no placeholder text", () => {
  for (const [path, s] of strings(site)) assert.ok(!/todo|lorem/i.test(s), `${path} has placeholder`);
});

test("links point at the repo", () => {
  assert.equal(site.repoUrl, "https://github.com/ashree2118/ai");
  assert.ok(site.archUrl.startsWith(site.repoUrl));
});

import { validateSite } from "./site.ts";

test("validateSite accepts the shipped content", () => {
  assert.deepEqual(validateSite(site), []);
});

test("validateSite rejects an empty array", () => {
  assert.ok(validateSite({ ...site, guardrails: [] }).length > 0);
});

test("validateSite rejects a step missing a field", () => {
  const broken = { ...site, evalSteps: [{ id: "x", title: "t" }] } as unknown as typeof site;
  assert.ok(validateSite(broken).length > 0);
});
