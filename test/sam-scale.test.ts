import { describe, expect, it } from "vitest";
import { checkWiring } from "../src/index.js";
import type { WiringInput } from "../src/types.js";
import sam from "../examples/sam-scale.json" with { type: "json" };
import { expectValidResult } from "./shape.js";

const input = sam as unknown as WiringInput;

describe("examples/sam-scale.json (Samantha stock scale)", () => {
  it("gives a valid result in both locales", () => { expectValidResult(checkWiring(input)); expectValidResult(checkWiring(input, { locale: "en" })); });
  it("has no blocked finding and one warning: HX711 GND taken from G7", () => {
    const r = checkWiring(input, { locale: "en" });
    expect(r.summary).toEqual({ blocked: 0, warning: 1, info: 0 });
    expect(r.findings[0]?.ruleId).toBe("ground-via-gpio");
  });
  it("is honest about what it could not check", () => {
    const ids = checkWiring(input).skipped.map((s) => s.ruleId);
    expect(ids).toEqual(expect.arrayContaining(["gpio-overcurrent", "rail-overcurrent", "supply-overcurrent", "bridge-amp-headroom"]));
  });
  it("flags the HX711 headroom trap once the module's AVDD is known (SparkFun-style 4.3 V)", () => {
    const withAvdd = structuredClone(input);
    withAvdd.parts.find((p) => p.ref === "HX1")!.bridgeAmp = { analogSupplyVolts: 4.3 };
    const f = checkWiring(withAvdd, { locale: "en" }).findings.find((x) => x.ruleId === "bridge-amp-headroom");
    expect(f?.severity).toBe("warning");
  });
  it("catches the classic mistakes on the same build", () => {
    const broken = structuredClone(input);
    broken.nets.find((n) => n.name === "3V3")!.members = ["U1.5V", "HX1.VCC"]; // fine for HX711 (≤ 5.5 V) …
    const r = checkWiring(broken, { locale: "en" });
    expect(r.findings.some((f) => f.ruleId === "logic-level-mismatch" && f.severity === "blocked")).toBe(true); // … but DT is then 5 V into a 3.3 V pin
  });
});
