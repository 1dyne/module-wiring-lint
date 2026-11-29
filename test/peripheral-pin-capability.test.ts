import { describe, expect, it } from "vitest";
import { hits, net, profiles } from "./helpers.js";
import { i2cModule } from "./i2c-helpers.js";

const onUno = (sda: string, scl: string) => ({ parts: [profiles.arduinoUnoR3("U1"), i2cModule("D1", ["0x3C"], { fiveVoltTolerant: true })], nets: [net("5V", ["U1.5V", "D1.VCC"]), net("GND", ["U1.GND", "D1.GND"]), net("SDA", [`U1.${sda}`, "D1.SDA"]), net("SCL", [`U1.${scl}`, "D1.SCL"])] });

describe("peripheral-pin-capability", () => {
  it("passes for I2C on A4/A5 of an UNO", () => expect(hits(onUno("A4", "A5"), "peripheral-pin-capability")).toHaveLength(0));
  it("blocks I2C on D2/D3 of an UNO (fixed pins)", () => expect(hits(onUno("D2", "D3"), "peripheral-pin-capability").map((f) => f.severity)).toEqual(["blocked", "blocked"]));
  it("only informs on an ESP32 (any pin can be routed)", () => {
    const input = { parts: [profiles.esp32Devkit("U1"), i2cModule("D1", ["0x3C"])], nets: [net("3V3", ["U1.3V3", "D1.VCC"]), net("GND", ["U1.GND", "D1.GND"]), net("SDA", ["U1.GPIO4", "D1.SDA"]), net("SCL", ["U1.GPIO5", "D1.SCL"])] };
    expect(hits(input, "peripheral-pin-capability").every((f) => f.severity === "info")).toBe(true);
  });
});
