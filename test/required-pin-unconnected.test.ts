import { describe, expect, it } from "vitest";
import { hits, net, profiles } from "./helpers.js";

const base = () => ({ parts: [profiles.esp32Devkit("U1"), profiles.hx711Module("HX1"), profiles.loadCell4Wire("LC1")], nets: [
  net("3V3", ["U1.3V3", "HX1.VCC"]), net("GND", ["U1.GND", "HX1.GND"]), net("SCK", ["U1.GPIO18", "HX1.SCK"]), net("DT", ["U1.GPIO19", "HX1.DT"]),
  net("E+", ["HX1.E+", "LC1.RED"]), net("E-", ["HX1.E-", "LC1.BLK"]), net("A+", ["HX1.A+", "LC1.WHT"]), net("A-", ["HX1.A-", "LC1.GRN"]),
] });

describe("required-pin-unconnected", () => {
  it("passes when all required pins are wired (B± optional)", () => expect(hits(base(), "required-pin-unconnected")).toHaveLength(0));
  it("blocks when DT is left open", () => {
    const input = base();
    input.nets = input.nets.filter((n) => n.name !== "DT");
    const f = hits(input, "required-pin-unconnected");
    expect(f[0]?.severity).toBe("blocked");
    expect(f[0]?.affected).toContain("HX1.DT");
  });
});
