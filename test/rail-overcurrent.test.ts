import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles, skips } from "./helpers.js";

const load = (ref: string, ma?: number) => mod(ref, [["VCC", ["power-in"]], ["GND", ["ground"]]], ma == null ? {} : { current: { typicalMa: ma } });
const circuit = (loads: ReturnType<typeof load>[], limit?: number) => {
  const b = profiles.esp32Devkit("U1");
  if (limit != null) b.pins.find((p) => p.name === "3V3")!.maxCurrentMa = limit;
  return { parts: [b, ...loads], nets: [net("3V3", ["U1.3V3", ...loads.map((l) => `${l.ref}.VCC`)]), net("GND", ["U1.GND", ...loads.map((l) => `${l.ref}.GND`)])] };
};

describe("rail-overcurrent", () => {
  it("passes under the limit", () => expect(hits(circuit([load("A", 100), load("B", 50)], 500), "rail-overcurrent")).toHaveLength(0));
  it("blocks above the limit", () => expect(hits(circuit([load("A", 400), load("B", 200)], 500), "rail-overcurrent")[0]?.severity).toBe("blocked"));
  it("blocks even with an unknown load once the known ones exceed it", () => expect(hits(circuit([load("A", 600), load("B")], 500), "rail-overcurrent")[0]?.severity).toBe("blocked"));
  it("skips when a load is unknown and the rest fit", () => expect(skips(circuit([load("A", 100), load("B")], 500), "rail-overcurrent")).toHaveLength(1));
});
