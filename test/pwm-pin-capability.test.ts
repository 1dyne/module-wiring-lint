import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles } from "./helpers.js";

const servo = mod("M1", [["V+", ["power-in"]], ["GND", ["ground"]], ["SIG", ["pwm-in"]]], { kind: "motor", hasDriver: true, flybackBuiltIn: true });
const wire = (pin: string, board = profiles.arduinoUnoR3("U1")) => ({ parts: [board, servo], nets: [net("GND", ["U1.GND", "M1.GND"]), net("SIG", [`U1.${pin}`, "M1.SIG"])] });

describe("pwm-pin-capability", () => {
  it("passes on D9", () => expect(hits(wire("D9"), "pwm-pin-capability")).toHaveLength(0));
  it("passes on any ESP32 output pin", () => expect(hits(wire("GPIO13", profiles.esp32Devkit("U1")), "pwm-pin-capability")).toHaveLength(0));
  it("warns on D7", () => expect(hits(wire("D7"), "pwm-pin-capability")[0]?.severity).toBe("warning"));
});
