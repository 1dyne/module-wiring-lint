// Reference adapter: vibe-forge / Dalgrak PartCard + circuit → WiringInput.
// Lives in test/ on purpose: the library never imports Dalgrak types (CONTRACT.md). Dalgrak can copy this.

import type { FirmwarePin, FirmwareUse, Net, Part, Pin, PinRole, WiringInput } from "../src/types.js";

export type VfPinRole = "power_in" | "power_5v" | "power_3v3" | "ground" | "gpio" | "analog" | "pwm" | "i2c_sda" | "i2c_scl" | "spi" | "uart" | "signal" | "passive";
export type VfCard = {
  id: string; model: string; type: string;
  voltageMin: number | null; voltageMax: number | null; logicVoltage: number | null;
  typicalCurrentMa: number | null; maxCurrentMa: number | null;
  interface: string[]; i2cAddresses: string[];
  pins: Array<{ name: string; roles: VfPinRole[] }>;
  board?: { ioRecommendedMa: number | null; ioAbsoluteMaxMa: number | null; rail3v3MaxMa: number | null; rail5vMaxMa: number | null; ioTolerates5V: boolean | null };
  needsSeriesResistor?: boolean; isMotor?: boolean;
};
export type VfComponent = { ref: string; type: string; valueOrModel: string; catalogId?: string };
export type VfCircuit = { supplyVoltage: number; components: VfComponent[]; nets: Array<{ name: string; kind: "power" | "ground" | "signal"; members: string[] }>; pinAssignments?: Array<{ symbol: string; pin: number; role: string }> };

const FAMILY: Record<string, NonNullable<Part["board"]>["family"]> = { "esp32-devkit-v1": "esp32", "xiao-esp32s3-sense": "esp32-s3", "m5stack-atoms3-lite": "esp32-s3", "arduino-uno-r3": "avr", "arduino-nano": "avr", "raspberry-pi-pico": "rp2040" };

// Pin directions the cards only give as "signal"/"passive", taken from the cards' own warnings text.
const KNOWN: Record<string, Record<string, PinRole[]>> = {
  "hx711-module": { DT: ["digital-out"], SCK: ["digital-in"], "E+": ["bridge-exc+"], "E-": ["bridge-exc-"], "A+": ["bridge-sig+"], "A-": ["bridge-sig-"], "B+": ["bridge-sig+"], "B-": ["bridge-sig-"] },
  "loadcell-bar-5kg": { RED: ["bridge-exc+"], BLK: ["bridge-exc-"], WHT: ["bridge-sig-"], GRN: ["bridge-sig+"] },
  "hc-sr04": { Trig: ["digital-in"], Echo: ["digital-out"] },
  "led-5mm": { A: ["anode"], C: ["cathode"] },
};
const REQUIRED: Record<string, string[]> = { "hx711-module": ["VCC", "GND", "DT", "SCK", "E+", "E-", "A+", "A-"], "loadcell-bar-5kg": ["RED", "BLK", "WHT", "GRN"] };

function pinRoles(card: VfCard, name: string, roles: VfPinRole[], isBoard: boolean): Pick<Pin, "roles" | "voltage"> {
  const known = KNOWN[card.id]?.[name];
  if (known) return { roles: known };
  const out: PinRole[] = [];
  let voltage: number | undefined;
  for (const r of roles) {
    if (r === "power_in") out.push("power-in");
    else if (r === "power_5v") { if (isBoard) { out.push("power-out"); voltage = 5; } else out.push("power-in"); }
    else if (r === "power_3v3") { if (isBoard) { out.push("power-out"); voltage = 3.3; } else out.push("power-in"); }
    else if (r === "ground") out.push("ground");
    else if (r === "gpio") out.push("gpio");
    else if (r === "analog") out.push(isBoard ? "adc" : "analog-out");
    else if (r === "pwm") out.push(isBoard ? "pwm" : "pwm-in");
    else if (r === "i2c_sda") out.push("i2c-sda");
    else if (r === "i2c_scl") out.push("i2c-scl");
    else if (r === "passive") out.push("passive");
    // "spi", "uart", "signal": direction unknown on the card
  }
  if (!isBoard && !out.length) out.push("unknown"); // the card does not say what this module pin does
  return voltage != null ? { roles: out, voltage } : { roles: out };
}

export function cardToPart(card: VfCard, ref: string, valueOrModel = ""): Part {
  const isBoard = card.type === "board";
  const kind: Part["kind"] = isBoard ? "board" : card.needsSeriesResistor ? "led" : card.id === "resistor" ? "resistor" : card.id === "drv8833-driver" ? "motor-driver" : card.isMotor ? "motor" : card.id === "hx711-module" ? "load-cell-amp" : card.id === "loadcell-bar-5kg" ? "load-cell" : card.type === "power" ? "regulator" : card.type === "display" ? "display" : card.type === "sensor" ? "sensor" : "module";
  const pins: Pin[] = card.pins.map((p) => {
    const pr = pinRoles(card, p.name, p.roles, isBoard);
    const pin: Pin = { name: p.name, ...pr };
    if (isBoard && card.board) {
      if (pr.roles.includes("gpio") && card.board.ioAbsoluteMaxMa != null) pin.maxCurrentMa = card.board.ioAbsoluteMaxMa;
      if (pr.voltage === 3.3 && card.board.rail3v3MaxMa != null) pin.maxCurrentMa = card.board.rail3v3MaxMa;
      if (pr.voltage === 5 && card.board.rail5vMaxMa != null) pin.maxCurrentMa = card.board.rail5vMaxMa;
    }
    if (REQUIRED[card.id]?.includes(p.name)) pin.required = true;
    return pin;
  });
  const part: Part = { ref, kind, model: card.model, pins, ...(valueOrModel ? { label: valueOrModel } : {}) };
  if (card.voltageMin != null || card.voltageMax != null) part.supplyRange = { ...(card.voltageMin != null ? { min: card.voltageMin } : {}), ...(card.voltageMax != null ? { max: card.voltageMax } : {}) };
  if (card.logicVoltage != null) part.logicVolts = card.logicVoltage;
  if (card.id === "hx711-module") part.logicFollowsSupply = true; // card: "DT·SCK 신호 전압은 VCC를 따라가요"
  if (isBoard) {
    if (card.board?.ioTolerates5V != null) part.fiveVoltTolerant = card.board.ioTolerates5V;
    const family = FAMILY[card.id];
    part.board = { ...(family ? { family } : {}), ...(family?.startsWith("esp32") ? { anyPinMux: true } : family === "avr" ? { anyPinMux: false } : {}) };
  }
  if (card.typicalCurrentMa != null || card.maxCurrentMa != null) part.current = { ...(card.typicalCurrentMa != null ? { typicalMa: card.typicalCurrentMa } : {}), ...(card.maxCurrentMa != null ? { maxMa: card.maxCurrentMa } : {}) };
  if (card.i2cAddresses.length) part.i2c = { addresses: card.i2cAddresses };
  if (card.isMotor && card.interface.includes("PWM") && kind === "motor") { part.hasDriver = true; part.flybackBuiltIn = true; } // hobby servo: own driver inside
  if (kind === "resistor") { const m = valueOrModel.match(/(\d+(?:\.\d+)?)\s*(k|K|M)?\s*(Ω|ohm|옴)/); if (m) part.resistor = { ohms: Number(m[1]) * (m[2] ? (m[2] === "M" ? 1e6 : 1e3) : 1) }; }
  return part;
}

const FW: Record<string, FirmwareUse> = { digital_output: "digital-out", digital_input: "digital-in", analog_input: "adc", pwm: "pwm" };

export function circuitToInput(circuit: VfCircuit, cards: VfCard[]): WiringInput {
  const byId = new Map(cards.map((c) => [c.id, c]));
  const parts: Part[] = [];
  for (const c of circuit.components) {
    const card = c.catalogId ? byId.get(c.catalogId) : undefined;
    parts.push(card ? cardToPart(card, c.ref, c.valueOrModel) : { ref: c.ref, kind: "other", model: c.valueOrModel, pins: [] });
  }
  const board = parts.find((p) => p.kind === "board");
  const firmware: FirmwarePin[] = [];
  for (const a of circuit.pinAssignments ?? []) {
    if (!board) break;
    const pinName = board.pins.find((p) => p.name === `G${a.pin}` || p.name === `GPIO${a.pin}` || p.name === `D${a.pin}` || p.name === `GP${a.pin}` || p.name === `${a.pin}`)?.name ?? `G${a.pin}`;
    firmware.push({ pin: `${board.ref}.${pinName}`, use: FW[a.role] ?? "other", label: a.symbol });
  }
  const nets: Net[] = circuit.nets.map((n) => ({ name: n.name, kind: n.kind, members: n.members }));
  return { parts, nets, firmware, supply: { kind: "usb", voltage: circuit.supplyVoltage } };
}
