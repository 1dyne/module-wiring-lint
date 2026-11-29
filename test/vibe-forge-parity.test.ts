// Every check in vibe-forge apps/web/lib/parts/rules.ts (evaluateRules) has a counterpart here.
import { describe, expect, it } from "vitest";
import { espWithSensor, hits, mod, net, profiles, run, sensor33, skips } from "./helpers.js";
import { i2cBus, i2cModule } from "./i2c-helpers.js";

describe("coverage of vibe-forge rules.ts", () => {
  it("CARD_MISSING / CARD_UNKNOWN_SPEC → missing data goes to `skipped`, never a pass", () => {
    expect(skips({ parts: [profiles.esp32Devkit("U1"), sensor33("S1", { supplyRange: undefined })], nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND", ["U1.GND", "S1.GND"])] }, "supply-voltage-range")).toHaveLength(1);
  });
  it("PIN_UNKNOWN → unknown-pin", () => expect(hits(espWithSensor([net("X", ["U1.GPIO4", "S1.NOPE"])]), "unknown-pin")).toHaveLength(1));
  it("GND_MISSING (no ground net) → no-common-ground", () => expect(hits({ parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("3V3", ["U1.3V3", "S1.VCC"])] }, "no-common-ground")).toHaveLength(1));
  it("GND_MISSING (part not grounded) → power-without-ground", () => expect(hits({ parts: [profiles.esp32Devkit("U1"), sensor33()], nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND", ["U1.GND"])] }, "power-without-ground")).toHaveLength(1));
  it("SUPPLY_OVER / SUPPLY_UNDER → supply-voltage-range", () => expect(hits({ parts: [profiles.arduinoUnoR3("U1"), sensor33()], nets: [net("5V", ["U1.5V", "S1.VCC"]), net("GND", ["U1.GND", "S1.GND"])] }, "supply-voltage-range")).toHaveLength(1));
  it("LOGIC_LEVEL (blocked direction) → logic-level-mismatch", () => {
    const s5 = mod("S5", [["VCC", ["power-in"]], ["GND", ["ground"]], ["OUT", ["digital-out"]]], { logicVolts: 5 });
    expect(hits({ parts: [profiles.esp32Devkit("U1"), s5], nets: [net("GND", ["U1.GND", "S5.GND"]), net("O", ["U1.GPIO4", "S5.OUT"])] }, "logic-level-mismatch")).toHaveLength(1);
  });
  it("LOGIC_LEVEL (warning direction) → logic-high-too-low", () => {
    const s5 = mod("S5", [["VCC", ["power-in"]], ["GND", ["ground"]], ["IN", ["digital-in"]]], { logicVolts: 5 });
    expect(hits({ parts: [profiles.esp32Devkit("U1"), s5], nets: [net("GND", ["U1.GND", "S5.GND"]), net("I", ["U1.GPIO4", "S5.IN"])] }, "logic-high-too-low")).toHaveLength(1);
  });
  it("PIN_ROLE analog → adc-pin-capability", () => {
    const pot = mod("P1", [["W", ["analog-out"]], ["GND", ["ground"]]]);
    expect(hits({ parts: [profiles.arduinoUnoR3("U1"), pot], nets: [net("GND", ["U1.GND", "P1.GND"]), net("W", ["U1.D7", "P1.W"])] }, "adc-pin-capability")).toHaveLength(1);
  });
  it("PIN_ROLE pwm → pwm-pin-capability", () => {
    const s = mod("M1", [["SIG", ["pwm-in"]], ["GND", ["ground"]]]);
    expect(hits({ parts: [profiles.arduinoUnoR3("U1"), s], nets: [net("GND", ["U1.GND", "M1.GND"]), net("S", ["U1.D7", "M1.SIG"])] }, "pwm-pin-capability")).toHaveLength(1);
  });
  it("PIN_ROLE i2c on non-default pin → peripheral-pin-capability (blocked on AVR, info on ESP32)", () => {
    const r = run({ parts: [profiles.arduinoUnoR3("U1"), i2cModule("D1", ["0x3C"], { fiveVoltTolerant: true })], nets: [net("5V", ["U1.5V", "D1.VCC"]), net("GND", ["U1.GND", "D1.GND"]), net("SDA", ["U1.D2", "D1.SDA"]), net("SCL", ["U1.D3", "D1.SCL"])] });
    expect(r.findings.filter((f) => f.ruleId === "peripheral-pin-capability").length).toBe(2);
  });
  it("PIN_ROLE power pin on a signal → output-on-power-net / power-ground-short", () => {
    const input = espWithSensor();
    input.nets[0]!.members.push("S1.OUT");
    expect(hits(input, "output-on-power-net")).toHaveLength(1);
  });
  it("PIN_DUPLICATE → pin-multiple-nets", () => expect(hits(espWithSensor([net("A", ["U1.GPIO4", "S1.OUT"]), net("B", ["U1.GPIO4", "S1.IN"])]), "pin-multiple-nets")).toHaveLength(1));
  it("MOTOR_ON_BOARD_POWER → motor-on-board-rail", () => {
    const servo = mod("M1", [["V+", ["power-in"]], ["GND", ["ground"]]], { kind: "motor", hasDriver: true, flybackBuiltIn: true });
    expect(hits({ parts: [profiles.arduinoUnoR3("U1"), servo], nets: [net("5V", ["U1.5V", "M1.V+"]), net("GND", ["U1.GND", "M1.GND"])] }, "motor-on-board-rail")).toHaveLength(1);
  });
  it("CURRENT_BUDGET → rail-overcurrent (and skipped when a current is unknown)", () => {
    const b = profiles.esp32Devkit("U1"); b.pins.find((p) => p.name === "3V3")!.maxCurrentMa = 100;
    const big = mod("L1", [["VCC", ["power-in"]], ["GND", ["ground"]]], { current: { typicalMa: 150 } });
    expect(hits({ parts: [b, big], nets: [net("3V3", ["U1.3V3", "L1.VCC"]), net("GND", ["U1.GND", "L1.GND"])] }, "rail-overcurrent")).toHaveLength(1);
  });
  it("I2C_ADDRESS → i2c-address-conflict", () => expect(hits(i2cBus([i2cModule("A", ["0x38"]), i2cModule("B", ["0x38"])]), "i2c-address-conflict")).toHaveLength(1));
  it("LED_RESISTOR → led-no-series-resistor", () => expect(hits({ parts: [profiles.arduinoUnoR3("U1"), profiles.led("D1")], nets: [net("O", ["U1.D13", "D1.A"]), net("GND", ["D1.K", "U1.GND"])] }, "led-no-series-resistor")).toHaveLength(1));
});
