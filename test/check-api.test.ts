// Cross-cutting behaviour of checkWiring: human labels in messages, `needs` on skipped entries, options.
import { describe, expect, it } from "vitest";
import { checkWiring } from "../src/index.js";
import { espWithSensor, net, profiles, sensor33 } from "./helpers.js";

describe("checkWiring", () => {
  it("leads with a part's label in messages but keeps REF.PIN; evidence and affected stay ids", () => {
    const s = sensor33("S1", { label: "온도 센서", supplyRange: { min: 3, max: 3.6 } });
    const input = { parts: [profiles.arduinoUnoR3("U1"), s], nets: [net("5V", ["U1.5V", "S1.VCC"]), net("GND", ["U1.GND", "S1.GND"])] };
    const ko = checkWiring(input).findings.find((f) => f.ruleId === "supply-voltage-range")!;
    expect(ko.message.startsWith("온도 센서 [S1]")).toBe(true);
    expect(ko.affected).toContain("S1.VCC");
    expect(ko.evidence).not.toContain("온도 센서");
    const en = checkWiring({ ...input, nets: [...input.nets, net("X", ["S1.OUT"])] }, { locale: "en" }).findings.find((f) => f.ruleId === "single-member-net")!;
    expect(en.message).toContain("온도 센서 [S1.OUT]");
  });
  it("does not touch refs that merely contain a labelled ref (U1 vs U10)", () => {
    const b = { ...profiles.esp32Devkit("U1"), label: "보드" };
    const r = checkWiring({ parts: [b], nets: [net("X", ["U10.A", "U1.GPIO4"])] }, { locale: "en" });
    const f = r.findings.find((x) => x.ruleId === "unknown-pin")!;
    expect(f.message).toContain("U10");
    expect(f.message).not.toContain("보드 [U10");
  });
  it("adds `needs` field paths to skipped entries and merges them per reason", () => {
    const r = checkWiring(espWithSensor([net("A", ["U1.GPIO4", "S1.OUT"])]), { locale: "en" });
    expect(r.skipped.find((s) => s.ruleId === "supply-overcurrent")?.needs).toEqual(["supply.maxCurrentMa"]);
    expect(r.skipped.find((s) => s.ruleId === "rail-overcurrent")?.needs).toEqual(["parts[U1].pins[3V3].maxCurrentMa"]);
    for (const s of r.skipped) for (const n of s.needs ?? []) expect(n).toMatch(/^(parts\[[^\]]+\](\.pins\[[^\]]+\])?(\.[A-Za-z]+)+|nets\[[^\]]+\]\.voltage|supply\.[A-Za-z]+|radios\.[A-Za-z]+)$/);
  });
  it("honours disable", () => {
    const input = espWithSensor([net("A", ["U1.GPIO12", "S1.OUT"])]);
    expect(checkWiring(input).findings.some((f) => f.ruleId === "strapping-pin-use")).toBe(true);
    expect(checkWiring(input, { disable: ["strapping-pin-use"] }).findings.some((f) => f.ruleId === "strapping-pin-use")).toBe(false);
  });
});
