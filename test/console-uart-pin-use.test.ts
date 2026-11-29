import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net } from "./helpers.js";

describe("console-uart-pin-use", () => {
  it("passes on a normal pin", () => expect(hits(espWithSensor([net("A", ["U1.GPIO4", "S1.IN"])]), "console-uart-pin-use")).toHaveLength(0));
  it("informs when TX0 drives a plain module input", () => expect(hits(espWithSensor([net("A", ["U1.TX0", "S1.IN"])]), "console-uart-pin-use")[0]?.severity).toBe("info"));
});
