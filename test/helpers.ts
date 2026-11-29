import { checkWiring, profiles } from "../src/index.js";
import type { CheckOptions, Net, Part, Pin, PinRole, WiringInput } from "../src/types.js";

export { profiles };

export const pin = (name: string, roles: PinRole[], extra: Partial<Pin> = {}): Pin => ({ name, roles, ...extra });

/** A generic breakout module. */
export function mod(ref: string, pins: Array<[string, PinRole[]] | Pin>, extra: Partial<Part> = {}): Part {
  return { ref, kind: "module", pins: pins.map((p) => (Array.isArray(p) ? pin(p[0], p[1]) : p)), ...extra };
}

/** A 3.3 V sensor with VCC/GND/OUT, not 5 V tolerant. */
export const sensor33 = (ref = "S1", extra: Partial<Part> = {}) =>
  mod(ref, [["VCC", ["power-in"]], ["GND", ["ground"]], ["OUT", ["digital-out"]], ["IN", ["digital-in"]]], { supplyRange: { min: 3.0, max: 3.6 }, logicFollowsSupply: true, fiveVoltTolerant: false, ...extra });

export const net = (name: string, members: string[], extra: Partial<Net> = {}): Net => ({ name, members, ...extra });

export const run = (input: WiringInput, opts: CheckOptions = {}) => checkWiring(input, { locale: "en", ...opts });
export const hits = (input: WiringInput, ruleId: string, opts: CheckOptions = {}) => run(input, opts).findings.filter((f) => f.ruleId === ruleId);
export const skips = (input: WiringInput, ruleId: string) => run(input).skipped.filter((s) => s.ruleId === ruleId);

/** ESP32 DevKit U1 + 3.3 V sensor S1 powered and grounded properly. */
export function espWithSensor(extraNets: Net[] = [], extraParts: Part[] = []): WiringInput {
  return {
    parts: [profiles.esp32Devkit("U1"), sensor33("S1"), ...extraParts],
    nets: [net("3V3", ["U1.3V3", "S1.VCC"]), net("GND", ["U1.GND", "S1.GND"]), ...extraNets],
  };
}
