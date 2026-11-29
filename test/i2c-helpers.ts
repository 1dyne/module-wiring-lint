import type { Part, WiringInput } from "../src/types.js";
import { mod, net, profiles } from "./helpers.js";

export const i2cModule = (ref: string, addr: string[], extra: Partial<Part> = {}) =>
  mod(ref, [["VCC", ["power-in"]], ["GND", ["ground"]], ["SDA", ["i2c-sda"]], ["SCL", ["i2c-scl"]]], { supplyRange: { min: 3, max: 5.5 }, logicFollowsSupply: true, fiveVoltTolerant: false, i2c: { addresses: addr, pullUps: { ohms: 4700 } }, ...extra });

/** ESP32 + modules on GPIO21/22, modules powered from `rail` (3V3 or VIN at 5 V). */
export function i2cBus(modules: Part[], opts: { rail?: "3V3" | "VIN"; extraParts?: Part[]; extraNets?: ReturnType<typeof net>[]; swap?: boolean } = {}): WiringInput {
  const rail = opts.rail ?? "3V3";
  const refs = modules.map((m) => m.ref);
  return {
    parts: [profiles.esp32Devkit("U1"), ...modules, ...(opts.extraParts ?? [])],
    nets: [
      net("PWR", [`U1.${rail}`, ...refs.map((r) => `${r}.VCC`)], rail === "VIN" ? { voltage: 5 } : {}),
      net("GND", ["U1.GND", ...refs.map((r) => `${r}.GND`)]),
      net("SDA", ["U1.GPIO21", ...refs.map((r, i) => `${r}.${opts.swap && i === 0 ? "SCL" : "SDA"}`)]),
      net("SCL", ["U1.GPIO22", ...refs.map((r, i) => `${r}.${opts.swap && i === 0 ? "SDA" : "SCL"}`)]),
      ...(opts.extraNets ?? []),
    ],
    firmware: [{ pin: "U1.GPIO21", use: "i2c-sda" }, { pin: "U1.GPIO22", use: "i2c-scl" }],
  };
}
