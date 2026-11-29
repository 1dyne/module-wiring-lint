import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles } from "./helpers.js";

const pot = mod("P1", [["VCC", ["power-in"]], ["GND", ["ground"]], ["WIPER", ["analog-out"]]]);
const wire = (pin: string) => ({ parts: [profiles.arduinoUnoR3("U1"), pot], nets: [net("5V", ["U1.5V", "P1.VCC"]), net("GND", ["U1.GND", "P1.GND"]), net("POT", [`U1.${pin}`, "P1.WIPER"])] });

describe("adc-pin-capability", () => {
  it("passes on A0", () => expect(hits(wire("A0"), "adc-pin-capability")).toHaveLength(0));
  it("blocks analog on D7", () => expect(hits(wire("D7"), "adc-pin-capability")[0]?.severity).toBe("blocked"));
  it("blocks firmware analogRead on a non-ADC ESP32 pin", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1")], nets: [], firmware: [{ pin: "U1.GPIO18", use: "adc" }] }, "adc-pin-capability")[0]?.severity).toBe("blocked");
  });
});
