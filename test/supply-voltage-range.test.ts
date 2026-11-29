import { describe, expect, it } from "vitest";
import { hits, net, profiles, sensor33, skips } from "./helpers.js";

describe("supply-voltage-range", () => {
  it("passes for a 3.3 V sensor on 3V3", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND", ["U1.GND", "S1.GND"])] }, "supply-voltage-range")).toHaveLength(0);
  });
  it("blocks a 3.3 V sensor on 5 V", () => {
    const f = hits({ parts: [profiles.arduinoUnoR3("U1"), sensor33()], nets: [net("5V", ["U1.5V", "S1.VCC"]), net("GND", ["U1.GND", "S1.GND"])] }, "supply-voltage-range");
    expect(f[0]?.severity).toBe("blocked");
    expect(f[0]?.evidence).toContain("5 V");
  });
  it("warns below the minimum", () => {
    const s = sensor33("S1", { supplyRange: { min: 4.5, max: 5.5 } });
    expect(hits({ parts: [profiles.esp32Devkit("U1"), s], nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND", ["U1.GND", "S1.GND"])] }, "supply-voltage-range")[0]?.severity).toBe("warning");
  });
  it("skips when the part has no range", () => {
    const s = sensor33("S1", { supplyRange: undefined });
    expect(skips({ parts: [profiles.esp32Devkit("U1"), s], nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND", ["U1.GND", "S1.GND"])] }, "supply-voltage-range")).toHaveLength(1);
  });
});
