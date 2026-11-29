import { describe, expect, it } from "vitest";
import { hits, net, profiles } from "./helpers.js";

describe("led-no-series-resistor", () => {
  it("passes with a resistor on the cathode side", () => {
    expect(hits({ parts: [profiles.arduinoUnoR3("U1"), profiles.led("D1"), profiles.resistor("R1", 330)], nets: [net("OUT", ["U1.D13", "D1.A"]), net("K", ["D1.K", "R1.1"]), net("GND", ["R1.2", "U1.GND"])] }, "led-no-series-resistor")).toHaveLength(0);
  });
  it("blocks an LED straight from a pin to GND", () => {
    expect(hits({ parts: [profiles.arduinoUnoR3("U1"), profiles.led("D1")], nets: [net("OUT", ["U1.D13", "D1.A"]), net("GND", ["D1.K", "U1.GND"])] }, "led-no-series-resistor")[0]?.severity).toBe("blocked");
  });
});
