import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net, profiles } from "./helpers.js";

describe("strapping-pin-use", () => {
  it("passes on a plain GPIO", () => expect(hits(espWithSensor([net("A", ["U1.GPIO4", "S1.OUT"])]), "strapping-pin-use")).toHaveLength(0));
  it("warns on GPIO12 (MTDI)", () => {
    const f = hits(espWithSensor([net("A", ["U1.GPIO12", "S1.OUT"])]), "strapping-pin-use");
    expect(f[0]?.severity).toBe("warning");
    expect(f[0]?.message).toContain("1.8 V");
  });
  it("mentions the pull-up when one sits on GPIO0", () => {
    const input = espWithSensor([net("A", ["U1.GPIO0", "S1.IN", "R1.1"])], [profiles.resistor("R1", 10000)]);
    input.nets[0]!.members.push("R1.2");
    expect(hits(input, "strapping-pin-use")[0]?.message).toContain("pull-up");
  });
});
