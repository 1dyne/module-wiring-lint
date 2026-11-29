import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net } from "./helpers.js";

describe("unknown-pin", () => {
  it("passes when every member resolves (aliases too)", () => {
    expect(hits(espWithSensor([net("SIG", ["U1.D4", "S1.OUT"])]), "unknown-pin")).toHaveLength(0);
  });
  it("blocks a missing pin and a missing part", () => {
    const f = hits(espWithSensor([net("SIG", ["U1.GPIO4", "S1.DATA"]), net("X", ["U9.A", "U1.GPIO5"])]), "unknown-pin");
    expect(f.map((x) => x.severity)).toEqual(["blocked", "blocked"]);
    expect(f[0]!.message).toContain("DATA");
  });
});
