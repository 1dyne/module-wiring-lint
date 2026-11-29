import { describe, expect, it } from "vitest";
import { hits, net, pin, profiles, skips } from "./helpers.js";

const board = (limit?: number) => { const b = profiles.arduinoUnoR3("U1"); if (limit != null) b.pins.find((p) => p.name === "D9")!.maxCurrentMa = limit; return b; };
const ledCircuit = (ohms: number, limit?: number) => ({
  parts: [board(limit), profiles.led("D1", { forwardVolts: 2, maxCurrentMa: 30 }), profiles.resistor("R1", ohms)],
  nets: [net("OUT", ["U1.D9", "R1.1"]), net("MID", ["R1.2", "D1.A"]), net("GND", ["U1.GND", "D1.K"])],
});

describe("gpio-overcurrent", () => {
  it("passes: 330 Ω LED from 5 V ≈ 9 mA under a 20 mA pin limit", () => expect(hits(ledCircuit(330, 20), "gpio-overcurrent")).toHaveLength(0));
  it("blocks: 100 Ω LED ≈ 30 mA over a 20 mA pin limit", () => {
    const f = hits(ledCircuit(100, 20), "gpio-overcurrent");
    expect(f[0]?.severity).toBe("blocked");
    expect(f[0]?.evidence).toContain("30 mA");
  });
  it("skips when the pin limit is unknown", () => expect(skips(ledCircuit(100), "gpio-overcurrent")).toHaveLength(1));
  void pin;
});
