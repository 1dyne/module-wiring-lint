import { describe, expect, it } from "vitest";
import { hits, net, profiles, skips } from "./helpers.js";

const c = (ohms: number, led = { forwardVolts: 2, currentMa: 10, maxCurrentMa: 20 }, watts?: number) => ({
  parts: [profiles.arduinoUnoR3("U1"), profiles.led("D1", led), profiles.resistor("R1", ohms, watts)],
  nets: [net("OUT", ["U1.D13", "R1.1"]), net("A", ["R1.2", "D1.A"]), net("GND", ["D1.K", "U1.GND"])],
});

describe("led-resistor-value", () => {
  it("passes: (5 − 2) / 330 Ω ≈ 9 mA", () => expect(hits(c(330), "led-resistor-value")).toHaveLength(0));
  it("blocks: (5 − 2) / 47 Ω ≈ 64 mA > 20 mA", () => {
    const f = hits(c(47), "led-resistor-value");
    expect(f[0]?.severity).toBe("blocked");
    expect(f[0]?.fix).toContain("300");
  });
  it("informs when far too dim", () => expect(hits(c(100000), "led-resistor-value")[0]?.severity).toBe("info"));
  it("warns when the supply is below Vf", () => expect(hits(c(330, { forwardVolts: 5.5, currentMa: 10, maxCurrentMa: 20 }), "led-resistor-value")[0]?.severity).toBe("warning"));
  it("blocks an overloaded resistor", () => expect(hits(c(10, { forwardVolts: 2, currentMa: 300, maxCurrentMa: 400 }, 0.25), "led-resistor-value").some((f) => f.message.includes("mW"))).toBe(true));
  it("skips without Vf", () => expect(skips(c(330, {} as never), "led-resistor-value")).toHaveLength(1));
});
