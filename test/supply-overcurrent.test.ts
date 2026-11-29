import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles, skips } from "./helpers.js";

const strip = mod("L1", [["VCC", ["power-in"]], ["GND", ["ground"]], ["DIN", ["digital-in"]]], { current: { typicalMa: 720 } });
const circuit = (boardMa: number | undefined, supplyMa: number) => {
  const b = profiles.esp32Devkit("U1");
  if (boardMa != null) b.current = { typicalMa: boardMa };
  return { parts: [b, strip], nets: [net("5V", ["U1.VIN", "L1.VCC"], { voltage: 5 }), net("GND", ["U1.GND", "L1.GND"])], supply: { kind: "usb" as const, voltage: 5, maxCurrentMa: supplyMa } };
};

describe("supply-overcurrent", () => {
  it("passes on a 3 A adapter", () => expect(hits(circuit(240, 3000), "supply-overcurrent")).toHaveLength(0));
  it("blocks 960 mA on a 500 mA USB port", () => expect(hits(circuit(240, 500), "supply-overcurrent")[0]?.severity).toBe("blocked"));
  it("skips when the board current is unknown and the rest fits", () => expect(skips(circuit(undefined, 3000), "supply-overcurrent")).toHaveLength(1));
});
