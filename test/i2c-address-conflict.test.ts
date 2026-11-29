import { describe, expect, it } from "vitest";
import { hits } from "./helpers.js";
import { i2cBus, i2cModule } from "./i2c-helpers.js";

describe("i2c-address-conflict", () => {
  it("passes for different addresses", () => expect(hits(i2cBus([i2cModule("D1", ["0x3C"]), i2cModule("D2", ["0x38"])]), "i2c-address-conflict")).toHaveLength(0));
  it("blocks two fixed 0x38 sensors", () => expect(hits(i2cBus([i2cModule("D1", ["0x38"]), i2cModule("D2", ["0x38"])]), "i2c-address-conflict")[0]?.severity).toBe("blocked"));
  it("warns when addresses can overlap but are selectable", () => expect(hits(i2cBus([i2cModule("D1", ["0x3C", "0x3D"]), i2cModule("D2", ["0x3c"])]), "i2c-address-conflict")[0]?.severity).toBe("warning"));
});
