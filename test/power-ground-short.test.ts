import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net, profiles } from "./helpers.js";

describe("power-ground-short", () => {
  it("passes for normal power and ground nets", () => expect(hits(espWithSensor(), "power-ground-short")).toHaveLength(0));
  it("blocks 3V3 joined to GND", () => expect(hits({ parts: [profiles.esp32Devkit("U1")], nets: [net("X", ["U1.3V3", "U1.GND"])] }, "power-ground-short")[0]?.severity).toBe("blocked"));
  it("blocks a ground pin on a declared power net", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1")], nets: [net("VBAD", ["U1.GND"], { kind: "power" })] }, "power-ground-short")[0]?.severity).toBe("blocked");
  });
  it("warns when a supply input sits on the same net as ground", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1")], nets: [net("X", ["U1.VIN", "U1.GND"])] }, "power-ground-short")[0]?.severity).toBe("warning");
  });
});
