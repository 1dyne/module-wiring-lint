// Runs the vibe-forge part cards through the checker via the reference adapter.
import { describe, expect, it } from "vitest";
import { checkWiring } from "../src/index.js";
import cardFile from "./fixtures/vibe-forge-part-cards.json" with { type: "json" };
import circuit from "./fixtures/sam-seed-circuit.json" with { type: "json" };
import { expectValidResult } from "./shape.js";
import { cardToPart, circuitToInput, type VfCard, type VfCircuit } from "./vibe-forge-adapter.js";

const cards = cardFile.cards as unknown as VfCard[];
const sam = circuit as unknown as VfCircuit;

function subsets<T>(xs: T[]): T[][] {
  const out: T[][] = [];
  for (let mask = 1; mask < 1 << xs.length; mask++) out.push(xs.filter((_, i) => mask & (1 << i)));
  return out;
}

describe("vibe-forge part cards used in sam-seed", () => {
  const used = sam.components.map((c) => c.catalogId);
  it("all three Samantha cards exist in the fixture", () => expect(used.every((id) => cards.some((c) => c.id === id))).toBe(true));

  for (const combo of subsets(sam.components)) {
    const refs = new Set(combo.map((c) => c.ref));
    const name = combo.map((c) => `${c.ref}(${c.catalogId})`).join(" + ");
    it(`combination ${name}: valid, deterministic result in ko and en`, () => {
      const sub: VfCircuit = { ...sam, components: combo, nets: sam.nets.map((n) => ({ ...n, members: n.members.filter((m) => refs.has(m.split(".")[0]!)) })).filter((n) => n.members.length) };
      const input = circuitToInput(sub, cards);
      for (const locale of ["ko", "en"] as const) {
        const r = checkWiring(input, { locale });
        expectValidResult(r);
        expect(checkWiring(input, { locale })).toEqual(r);
      }
    });
  }

  it("full Samantha circuit: no blocked wiring; G7-as-ground warned; missing data reported as skipped", () => {
    const r = checkWiring(circuitToInput(sam, cards), { locale: "en" });
    const byRule = (id: string) => r.findings.filter((f) => f.ruleId === id);
    expect(r.findings.filter((f) => f.severity === "blocked")).toEqual([]);
    expect(byRule("ground-via-gpio")[0]?.affected).toEqual(["HX1.GND", "U1.G7", "GND(G7 대용)"]);
    // The ATOMS3 Lite card lists no G35 (on-board LED), so the seed's LED pin assignment cannot be resolved.
    expect(byRule("firmware-wiring-mismatch")[0]?.affected).toEqual(["U1.G35"]);
    expect(r.skipped.map((s) => s.ruleId)).toEqual(expect.arrayContaining(["gpio-overcurrent", "bridge-amp-headroom"]));
  });
});

describe("every vibe-forge part card", () => {
  const boards = cards.filter((c) => c.type === "board" && c.pins.length);
  for (const card of cards) {
    it(`${card.id}: alone and wired to each board without crashing`, () => {
      expectValidResult(checkWiring({ parts: [cardToPart(card, "X1")], nets: [] }));
      for (const b of boards) {
        if (b.id === card.id) continue;
        const board = cardToPart(b, "U1"), part = cardToPart(card, "X1");
        const rail = board.pins.find((p) => p.voltage === 3.3) ?? board.pins.find((p) => p.voltage === 5);
        const gnd = board.pins.find((p) => p.roles.includes("ground"));
        const vin = part.pins.find((p) => p.roles.includes("power-in"));
        const pgnd = part.pins.find((p) => p.roles.includes("ground"));
        const gpio = board.pins.find((p) => p.roles.includes("gpio"));
        const sig = part.pins.find((p) => !p.roles.some((r) => r === "power-in" || r === "ground"));
        const nets = [
          ...(rail && vin ? [{ name: "PWR", members: [`U1.${rail.name}`, `X1.${vin.name}`] }] : []),
          ...(gnd && pgnd ? [{ name: "GND", members: [`U1.${gnd.name}`, `X1.${pgnd.name}`] }] : []),
          ...(gpio && sig ? [{ name: "SIG", members: [`U1.${gpio.name}`, `X1.${sig.name}`] }] : []),
        ];
        expectValidResult(checkWiring({ parts: [board, part], nets }, { locale: "ko" }));
      }
    });
  }
});
