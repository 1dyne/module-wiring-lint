import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles } from "./helpers.js";

const relay = mod("K1", [["COIL+", ["passive"]], ["COIL-", ["passive"]]], { kind: "relay" });
const diode = mod("D1", [["A", ["anode"]], ["K", ["cathode"]]], { kind: "diode" });
const base = (withDiode: boolean) => ({
  parts: [profiles.arduinoUnoR3("U1"), relay, ...(withDiode ? [diode] : [])],
  nets: [net("5V", ["U1.5V", "K1.COIL+", ...(withDiode ? ["D1.K"] : [])]), net("SW", ["K1.COIL-", ...(withDiode ? ["D1.A"] : [])], { kind: "signal" })],
});

describe("inductive-load-no-flyback", () => {
  it("passes with a diode across the coil", () => expect(hits(base(true), "inductive-load-no-flyback")).toHaveLength(0));
  it("warns without one", () => expect(hits(base(false), "inductive-load-no-flyback")[0]?.severity).toBe("warning"));
  it("passes for a relay module with built-in diode", () => {
    const input = base(false);
    input.parts[1] = { ...relay, flybackBuiltIn: true };
    expect(hits(input, "inductive-load-no-flyback")).toHaveLength(0);
  });
});
