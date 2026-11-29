import { describe, expect, it } from "vitest";
import { espWithSensor, hits, mod, net, profiles, run } from "./helpers.js";

const mystery = () => mod("X1", [["VCC", ["power-in"]], ["GND", ["ground"]], ["P3", ["unknown"]]]);

describe("part-data-unknown", () => {
  it("passes when every pin's role is known", () => expect(hits(espWithSensor([net("A", ["U1.GPIO4", "S1.OUT"])]), "part-data-unknown")).toHaveLength(0));
  it("gives one info finding naming the parts that are too unknown", () => {
    const input = { parts: [profiles.esp32Devkit("U1"), mystery(), mod("X2", [])], nets: [net("3V3", ["U1.3V3", "X1.VCC"]), net("GND", ["U1.GND", "X1.GND"]), net("S", ["U1.GPIO4", "X1.P3"])] };
    const f = hits(input, "part-data-unknown");
    expect(f).toHaveLength(1);
    expect(f[0]?.severity).toBe("info");
    expect(f[0]?.affected).toEqual(["X1", "X2"]);
  });
  it("makes role-based rules skip the unknown pin instead of passing", () => {
    const input = { parts: [profiles.esp32Devkit("U1"), mystery()], nets: [net("3V3", ["U1.3V3", "X1.VCC"]), net("GND", ["U1.GND", "X1.GND"]), net("S", ["U1.GPIO4", "X1.P3"])] };
    const r = run(input);
    for (const id of ["logic-level-mismatch", "output-contention", "i2c-sda-scl-swapped", "uart-not-crossed", "adc-pin-capability"]) {
      const s = r.skipped.find((x) => x.ruleId === id && x.why.includes("X1.P3"));
      expect(s, id).toBeDefined();
      expect(s?.needs).toEqual(["parts[X1].pins[P3].roles"]);
    }
    expect(r.skipped.some((x) => x.ruleId === "duplicate-ref")).toBe(false); // does not use pin roles
  });
});
