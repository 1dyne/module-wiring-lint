import { describe, expect, it } from "vitest";
import { hits } from "./helpers.js";
import { i2cBus, i2cModule } from "./i2c-helpers.js";

describe("i2c-sda-scl-swapped", () => {
  it("passes SDA→SDA, SCL→SCL", () => expect(hits(i2cBus([i2cModule("D1", ["0x3C"])]), "i2c-sda-scl-swapped")).toHaveLength(0));
  it("blocks swapped lines", () => {
    const f = hits(i2cBus([i2cModule("D1", ["0x3C"])], { swap: true }), "i2c-sda-scl-swapped");
    expect(f[0]?.severity).toBe("blocked");
    expect(f).toHaveLength(2);
  });
});
