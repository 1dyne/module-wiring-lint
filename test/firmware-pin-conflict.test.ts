import { describe, expect, it } from "vitest";
import { hits, profiles } from "./helpers.js";

describe("firmware-pin-conflict", () => {
  it("passes for one job per pin", () => expect(hits({ parts: [profiles.esp32Devkit("U1")], nets: [], firmware: [{ pin: "U1.GPIO4", use: "digital-out" }, { pin: "U1.GPIO5", use: "pwm" }] }, "firmware-pin-conflict")).toHaveLength(0));
  it("blocks two jobs on GPIO4", () => expect(hits({ parts: [profiles.esp32Devkit("U1")], nets: [], firmware: [{ pin: "U1.GPIO4", use: "digital-out", label: "LED" }, { pin: "U1.D4", use: "adc", label: "POT" }] }, "firmware-pin-conflict")[0]?.severity).toBe("blocked"));
});
