import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net } from "./helpers.js";

describe("input-only-pin-output", () => {
  it("passes when an input-only pin reads a module output", () => expect(hits(espWithSensor([net("A", ["U1.GPIO34", "S1.OUT"])]), "input-only-pin-output")).toHaveLength(0));
  it("blocks driving a module input from GPIO35", () => expect(hits(espWithSensor([net("A", ["U1.GPIO35", "S1.IN"])]), "input-only-pin-output")[0]?.severity).toBe("blocked"));
});
