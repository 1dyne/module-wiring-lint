import { describe, expect, it } from "vitest";
import { hits } from "./helpers.js";
import { i2cBus, i2cModule } from "./i2c-helpers.js";

describe("i2c-pullup-overvoltage", () => {
  it("passes for a module powered (and pulled up) at 3.3 V", () => expect(hits(i2cBus([i2cModule("D1", ["0x3C"])]), "i2c-pullup-overvoltage")).toHaveLength(0));
  it("blocks a 5 V-powered module whose pull-ups go to 5 V on a 3.3 V ESP32", () => {
    const f = hits(i2cBus([i2cModule("D1", ["0x3C"], { fiveVoltTolerant: true })], { rail: "VIN" }), "i2c-pullup-overvoltage");
    expect(f[0]?.severity).toBe("blocked");
    expect(f[0]?.affected).toContain("U1");
  });
});
