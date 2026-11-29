import { expect } from "vitest";
import { RULES } from "../src/index.js";
import type { CheckResult } from "../src/types.js";

const IDS = new Set(RULES.map((r) => r.id));

/** Asserts a CheckResult follows CONTRACT.md and is JSON-serialisable. */
export function expectValidResult(r: CheckResult) {
  expect(JSON.parse(JSON.stringify(r))).toEqual(r);
  const count = { blocked: 0, warning: 0, info: 0 };
  for (const f of r.findings) {
    expect(IDS.has(f.ruleId)).toBe(true);
    expect(["info", "warning", "blocked"]).toContain(f.severity);
    expect(f.message.length).toBeGreaterThan(10);
    expect(f.message).not.toMatch(/undefined|NaN|\[object/);
    expect(f.evidence.length).toBeGreaterThan(0);
    expect(Array.isArray(f.affected) && f.affected.length > 0).toBe(true);
    count[f.severity]++;
  }
  expect(r.summary).toEqual(count);
  for (const s of r.skipped) { expect(IDS.has(s.ruleId)).toBe(true); expect(s.why).not.toMatch(/undefined|NaN/); }
}
