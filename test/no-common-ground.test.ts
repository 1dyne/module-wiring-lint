import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net, profiles, sensor33 } from "./helpers.js";

describe("no-common-ground", () => {
  it("passes with one shared ground", () => expect(hits(espWithSensor([net("SIG", ["U1.GPIO4", "S1.OUT"])]), "no-common-ground")).toHaveLength(0));
  it("blocks when signal-sharing parts have separate grounds", () => {
    const input = { parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND_A", ["U1.GND"], { kind: "ground" as const }), net("GND_B", ["S1.GND"], { kind: "ground" as const }), net("SIG", ["U1.GPIO4", "S1.OUT"])] };
    expect(hits(input, "no-common-ground")[0]?.severity).toBe("blocked");
  });
  it("blocks when there is no ground net at all", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("SIG", ["U1.GPIO4", "S1.OUT"])] }, "no-common-ground")[0]?.severity).toBe("blocked");
  });
});
