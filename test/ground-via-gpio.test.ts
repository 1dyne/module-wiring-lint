import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net, profiles, sensor33 } from "./helpers.js";

describe("ground-via-gpio", () => {
  it("passes when GND goes to a GND pin", () => expect(hits(espWithSensor(), "ground-via-gpio")).toHaveLength(0));
  it("warns when a module's GND is a GPIO held low", () => {
    const input = { parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND*", ["U1.GPIO4", "S1.GND"], { kind: "ground" as const })], firmware: [{ pin: "U1.GPIO4", use: "ground-low" as const }] };
    const f = hits(input, "ground-via-gpio");
    expect(f[0]?.severity).toBe("warning");
    expect(f[0]?.message).toContain("LOW");
  });
  it("says so when firmware does not drive the pin low", () => {
    const input = { parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND*", ["U1.GPIO4", "S1.GND"], { kind: "ground" as const })], firmware: [] };
    expect(hits(input, "ground-via-gpio")[0]?.message).toContain("does not set");
  });
});
