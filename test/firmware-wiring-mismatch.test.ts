import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net } from "./helpers.js";

describe("firmware-wiring-mismatch", () => {
  it("passes when firmware reads a module output", () => expect(hits({ ...espWithSensor([net("A", ["U1.GPIO4", "S1.OUT"])]), firmware: [{ pin: "U1.GPIO4", use: "digital-in" }] }, "firmware-wiring-mismatch")).toHaveLength(0));
  it("warns when firmware reads a pin wired only to a module input", () => expect(hits({ ...espWithSensor([net("A", ["U1.GPIO4", "S1.IN"])]), firmware: [{ pin: "U1.GPIO4", use: "digital-in" }] }, "firmware-wiring-mismatch")[0]?.severity).toBe("warning"));
  it("warns for firmware on a pin that does not exist", () => expect(hits({ ...espWithSensor(), firmware: [{ pin: "U1.GPIO99", use: "digital-out" }] }, "firmware-wiring-mismatch")[0]?.severity).toBe("warning"));
  it("informs when a firmware pin is not wired", () => expect(hits({ ...espWithSensor(), firmware: [{ pin: "U1.GPIO4", use: "digital-out" }] }, "firmware-wiring-mismatch")[0]?.severity).toBe("info"));
});
