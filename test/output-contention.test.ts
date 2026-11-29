import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net } from "./helpers.js";

describe("output-contention", () => {
  it("passes for module output into a board input", () => {
    expect(hits({ ...espWithSensor([net("SIG", ["U1.GPIO4", "S1.OUT"])]), firmware: [{ pin: "U1.GPIO4", use: "digital-in" }] }, "output-contention")).toHaveLength(0);
  });
  it("blocks when firmware drives a pin that a module also drives", () => {
    expect(hits({ ...espWithSensor([net("SIG", ["U1.GPIO4", "S1.OUT"])]), firmware: [{ pin: "U1.GPIO4", use: "digital-out" }] }, "output-contention")[0]?.severity).toBe("blocked");
  });
});
