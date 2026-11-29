import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net, profiles, sensor33 } from "./helpers.js";

describe("power-without-ground", () => {
  it("passes when powered and grounded", () => expect(hits(espWithSensor(), "power-without-ground")).toHaveLength(0));
  it("blocks a powered part with no ground", () => {
    const f = hits({ parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("3V3", ["U1.3V3", "S1.VCC"])] }, "power-without-ground");
    expect(f[0]?.severity).toBe("blocked");
  });
  it("warns for ground but no power", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("GND", ["U1.GND", "S1.GND"])] }, "power-without-ground")[0]?.severity).toBe("warning");
  });
});
