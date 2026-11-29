import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net } from "./helpers.js";

describe("pin-multiple-nets", () => {
  it("passes when each pin is in one net", () => expect(hits(espWithSensor([net("SIG", ["U1.GPIO4", "S1.OUT"])]), "pin-multiple-nets")).toHaveLength(0));
  it("blocks a pin in two signal nets", () => {
    const f = hits(espWithSensor([net("A", ["U1.GPIO4", "S1.OUT"]), net("B", ["U1.GPIO4", "S1.IN"])]), "pin-multiple-nets");
    expect(f[0]?.severity).toBe("blocked");
    expect(f[0]?.affected).toContain("U1.GPIO4");
  });
});
