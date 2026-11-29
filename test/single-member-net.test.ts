import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net } from "./helpers.js";

describe("single-member-net", () => {
  it("passes for two-pin nets", () => expect(hits(espWithSensor([net("SIG", ["U1.GPIO4", "S1.OUT"])]), "single-member-net")).toHaveLength(0));
  it("warns for a dangling net", () => expect(hits(espWithSensor([net("SIG", ["S1.OUT"])]), "single-member-net")[0]?.severity).toBe("warning"));
});
