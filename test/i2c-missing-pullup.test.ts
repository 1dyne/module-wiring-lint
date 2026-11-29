import { describe, expect, it } from "vitest";
import { hits, net, profiles, skips } from "./helpers.js";
import { i2cBus, i2cModule } from "./i2c-helpers.js";

describe("i2c-missing-pullup", () => {
  it("passes when a module has pull-ups", () => expect(hits(i2cBus([i2cModule("D1", ["0x3C"])]), "i2c-missing-pullup")).toHaveLength(0));
  it("passes with discrete resistors to 3V3", () => {
    const input = i2cBus([i2cModule("D1", ["0x3C"], { i2c: { addresses: ["0x3C"], pullUps: false } })], {
      extraParts: [profiles.resistor("R1", 4700), profiles.resistor("R2", 4700)],
    });
    input.nets[0]!.members.push("R1.2", "R2.2");
    input.nets[2]!.members.push("R1.1");
    input.nets[3]!.members.push("R2.1");
    expect(hits(input, "i2c-missing-pullup")).toHaveLength(0);
  });
  it("warns when no device has pull-ups", () => {
    const f = hits(i2cBus([i2cModule("D1", ["0x3C"], { i2c: { addresses: ["0x3C"], pullUps: false } })]), "i2c-missing-pullup");
    expect(f.map((x) => x.severity)).toEqual(["warning", "warning"]);
  });
  it("skips when pull-up presence is unknown", () => {
    expect(skips(i2cBus([i2cModule("D1", ["0x3C"], { i2c: { addresses: ["0x3C"] } })]), "i2c-missing-pullup").length).toBeGreaterThan(0);
  });
  void net;
});
