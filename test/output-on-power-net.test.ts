import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net } from "./helpers.js";

describe("output-on-power-net", () => {
  it("passes for an output on a signal net", () => expect(hits(espWithSensor([net("SIG", ["U1.GPIO4", "S1.OUT"])]), "output-on-power-net")).toHaveLength(0));
  it("blocks a module output tied to 3V3", () => {
    const input = espWithSensor();
    input.nets[0]!.members.push("S1.OUT");
    expect(hits(input, "output-on-power-net")[0]?.severity).toBe("blocked");
  });
  it("leaves a GPIO used as a module's ground to ground-via-gpio", () => {
    const input = { ...espWithSensor(), firmware: [{ pin: "U1.GPIO4", use: "digital-out" as const }] };
    input.nets = [input.nets[0]!, net("GND*", ["U1.GPIO4", "S1.GND"], { kind: "ground" })];
    expect(hits(input, "output-on-power-net")).toHaveLength(0);
  });
});
