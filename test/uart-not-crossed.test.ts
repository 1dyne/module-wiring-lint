import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles } from "./helpers.js";

const gps = mod("G1", [["VCC", ["power-in"]], ["GND", ["ground"]], ["TX", ["uart-tx"]], ["RX", ["uart-rx"]]], { logicVolts: 3.3, fiveVoltTolerant: false, supplyRange: { min: 3, max: 5 } });
const base = (a: string, b: string) => ({ parts: [profiles.esp32Devkit("U1"), gps], nets: [net("3V3", ["U1.3V3", "G1.VCC"]), net("GND", ["U1.GND", "G1.GND"]), net("L1", ["U1.GPIO16", `G1.${a}`]), net("L2", ["U1.GPIO17", `G1.${b}`])], firmware: [{ pin: "U1.GPIO16", use: "uart-rx" as const }, { pin: "U1.GPIO17", use: "uart-tx" as const }] });

describe("uart-not-crossed", () => {
  it("passes when crossed (board RX ← module TX)", () => expect(hits(base("TX", "RX"), "uart-not-crossed")).toHaveLength(0));
  it("blocks TX–TX and RX–RX", () => expect(hits(base("RX", "TX"), "uart-not-crossed").map((f) => f.severity)).toEqual(["blocked", "blocked"]));
  it("blocks TX–TX between two modules on a fixed-pin Arduino", () => {
    const f = hits({ parts: [profiles.arduinoUnoR3("U1"), gps], nets: [net("GND", ["U1.GND", "G1.GND"]), net("5V", ["U1.5V", "G1.VCC"]), net("T", ["U1.D1", "G1.TX"])] }, "uart-not-crossed");
    expect(f[0]?.severity).toBe("blocked");
  });
});
