import { describe, expect, it } from "vitest";
import { hits } from "./helpers.js";
import { i2cBus, i2cModule } from "./i2c-helpers.js";

const pu = (ohms: number) => ({ i2c: { addresses: [] as string[], pullUps: { ohms } } });

describe("i2c-pullup-value", () => {
  it("passes for one 4.7 kΩ pull-up", () => expect(hits(i2cBus([i2cModule("D1", ["0x3C"])]), "i2c-pullup-value")).toHaveLength(0));
  it("warns when many modules' pull-ups in parallel drop below 1 kΩ", () => {
    const mods = ["D1", "D2", "D3", "D4", "D5", "D6"].map((r, i) => i2cModule(r, [`0x${(0x40 + i).toString(16)}`], pu(4700)));
    const f = hits(i2cBus(mods), "i2c-pullup-value");
    expect(f[0]?.severity).toBe("warning");
    expect(f[0]?.evidence).toContain("783");
  });
  it("uses the UM10204 minimum (VDD − 0.4 V) / 3 mA: 1.2 kΩ is fine at 3.3 V but too low at 5 V", () => {
    const one = () => [i2cModule("D1", ["0x3C"], { ...pu(1200), fiveVoltTolerant: true })];
    expect(hits(i2cBus(one()), "i2c-pullup-value")).toHaveLength(0);
    const f = hits(i2cBus(one(), { rail: "VIN" }), "i2c-pullup-value");
    expect(f[0]?.severity).toBe("warning");
    expect(f[0]?.evidence).toContain("1.53 kΩ");
  });
  it("warns above 10 kΩ", () => expect(hits(i2cBus([i2cModule("D1", ["0x3C"], pu(47000))]), "i2c-pullup-value")[0]?.severity).toBe("warning"));
});
