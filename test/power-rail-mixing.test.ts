import { describe, expect, it } from "vitest";
import { hits, net, profiles } from "./helpers.js";

describe("power-rail-mixing", () => {
  it("passes with separate rails", () => expect(hits({ parts: [profiles.arduinoUnoR3("U1")], nets: [net("5V", ["U1.5V"]), net("3V3", ["U1.3V3"])] }, "power-rail-mixing")).toHaveLength(0));
  it("blocks 3.3 V and 5 V on one net", () => {
    const f = hits({ parts: [profiles.arduinoUnoR3("U1")], nets: [net("RAIL", ["U1.5V", "U1.3.3V"])] }, "power-rail-mixing");
    expect(f[0]?.severity).toBe("blocked");
    expect(f[0]?.message).toContain("3.3 V");
  });
});
