import { describe, expect, it } from "vitest";
import { hits, net, profiles, skips } from "./helpers.js";

const sparkfun = (rail: "3V3" | "VIN") => ({
  parts: [profiles.esp32Devkit("U1"), profiles.sparkfunHx711("HX1")],
  nets: [net("VSUP", [`U1.${rail}`, "HX1.VCC"], rail === "VIN" ? { voltage: 5 } : {}), net("3V3", ["U1.3V3", "HX1.VDD"]), net("GND", ["U1.GND", "HX1.GND"])],
});

describe("bridge-amp-headroom", () => {
  it("passes: SparkFun HX711 with VCC at 5 V (AVDD 4.3 V + 0.1 V ≤ 5 V)", () => {
    const input = sparkfun("VIN");
    input.nets[1] = net("3V3", ["U1.3V3", "HX1.VDD"]);
    expect(hits(input, "bridge-amp-headroom")).toHaveLength(0);
  });
  it("warns: SparkFun HX711 with VCC at 3.3 V", () => {
    const input = sparkfun("3V3");
    input.nets = [net("3V3", ["U1.3V3", "HX1.VCC", "HX1.VDD"]), net("GND", ["U1.GND", "HX1.GND"])];
    const f = hits(input, "bridge-amp-headroom");
    expect(f[0]?.severity).toBe("warning");
    expect(f[0]?.evidence).toContain("4.4 V");
  });
  it("skips a generic module whose AVDD is unknown", () => {
    expect(skips({ parts: [profiles.esp32Devkit("U1"), profiles.hx711Module("HX1")], nets: [net("3V3", ["U1.3V3", "HX1.VCC"]), net("GND", ["U1.GND", "HX1.GND"])] }, "bridge-amp-headroom")).toHaveLength(1);
  });
});
