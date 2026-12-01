import { describe, expect, it } from "vitest";
import { hits, net, pin, profiles, skips } from "./helpers.js";

const board = (limit?: number) => { const b = profiles.arduinoUnoR3("U1"); const d9 = b.pins.find((p) => p.name === "D9")!; if (limit != null) d9.maxCurrentMa = limit; else delete d9.maxCurrentMa; return b; };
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
  it("uses the UNO's documented 20 mA per-pin limit out of the box", () => {
    const input = ledCircuit(100, 20);
    input.parts[0] = profiles.arduinoUnoR3("U1");
    expect(hits(input, "gpio-overcurrent")[0]?.evidence).toContain("limit 20 mA");
  });
  it("blocks when all GPIO loads together exceed the chip total (UNO: 200 mA on VCC/GND)", () => {
    const leds = [2, 3, 4, 5, 6, 7, 8].map((n) => [profiles.led(`D${n}x`, { forwardVolts: 2, maxCurrentMa: 40 }), profiles.resistor(`R${n}`, 100)] as const);
    const b = profiles.arduinoUnoR3("U1");
    for (const p of b.pins) if (p.maxCurrentMa) p.maxCurrentMa = 40;
    const input = { parts: [b, ...leds.flat()], nets: [net("GND", ["U1.GND", ...leds.map(([l]) => `${l.ref}.K`)]), ...leds.flatMap(([l, r], i) => [net(`O${i}`, [`U1.D${i + 2}`, `${r.ref}.1`]), net(`M${i}`, [`${r.ref}.2`, `${l.ref}.A`])])] };
    const f = hits(input, "gpio-overcurrent");
    expect(f.map((x) => x.severity)).toEqual(["blocked"]);
    expect(f[0]?.evidence).toContain("210 mA");
  });
  void pin;
});
