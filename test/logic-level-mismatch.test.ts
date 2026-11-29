import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles, skips } from "./helpers.js";

const sensor5 = (extra = {}) => mod("S5", [["VCC", ["power-in"]], ["GND", ["ground"]], ["ECHO", ["digital-out"]], ["TRIG", ["digital-in"]]], { supplyRange: { min: 4.5, max: 5.5 }, logicFollowsSupply: true, ...extra });

describe("logic-level-mismatch", () => {
  const wire = (board: ReturnType<typeof profiles.esp32Devkit>, rail: string, sig: string) => ({
    parts: [board, sensor5()], nets: [net("5V", [`U1.${rail}`, "S5.VCC"]), net("GND", ["U1.GND", "S5.GND"]), net("ECHO", [`U1.${sig}`, "S5.ECHO"])],
  });
  it("passes: 5 V output into a 5 V Arduino", () => expect(hits(wire(profiles.arduinoUnoR3("U1"), "5V", "D2"), "logic-level-mismatch")).toHaveLength(0));
  it("blocks: 5 V HC-SR04-style Echo into a 3.3 V ESP32", () => {
    const input = wire(profiles.esp32Devkit("U1"), "VIN", "GPIO4");
    input.nets[0] = net("5V", ["U1.VIN", "S5.VCC"], { voltage: 5 });
    const f = hits(input, "logic-level-mismatch");
    expect(f[0]?.severity).toBe("blocked");
    expect(f[0]?.evidence).toContain("5 V");
  });
  it("skips when the receiver's tolerance is unknown", () => {
    const board = profiles.esp32Devkit("U1");
    delete (board as { fiveVoltTolerant?: boolean }).fiveVoltTolerant;
    const input = wire(board, "VIN", "GPIO4");
    input.nets[0] = net("5V", ["U1.VIN", "S5.VCC"], { voltage: 5 });
    expect(skips(input, "logic-level-mismatch").length).toBeGreaterThan(0);
  });
});
