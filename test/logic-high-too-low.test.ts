import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles } from "./helpers.js";

const strip = (v: number) => mod("L1", [["VCC", ["power-in"]], ["GND", ["ground"]], ["DIN", ["digital-in"]]], { logicFollowsSupply: true, supplyRange: { min: 3, max: 5.5 } });

describe("logic-high-too-low", () => {
  it("passes when a 3.3 V board drives a 3.3 V input", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1"), strip(3.3)], nets: [net("3V3", ["U1.3V3", "L1.VCC"]), net("GND", ["U1.GND", "L1.GND"]), net("D", ["U1.GPIO4", "L1.DIN"])] }, "logic-high-too-low")).toHaveLength(0);
  });
  it("warns when a 3.3 V board drives a 5 V-powered input", () => {
    const f = hits({ parts: [profiles.esp32Devkit("U1"), strip(5)], nets: [net("5V", ["U1.VIN", "L1.VCC"], { voltage: 5 }), net("GND", ["U1.GND", "L1.GND"]), net("D", ["U1.GPIO4", "L1.DIN"])] }, "logic-high-too-low");
    expect(f[0]?.severity).toBe("warning");
  });
});
