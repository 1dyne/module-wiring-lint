import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles } from "./helpers.js";

const sd = mod("SD1", [["VCC", ["power-in"]], ["GND", ["ground"]], ["SCK", ["spi-sck"]], ["MOSI", ["spi-mosi"]], ["MISO", ["spi-miso"]], ["CS", ["spi-cs"]]], { logicVolts: 5, fiveVoltTolerant: true });
const wire = (m: Record<string, string>) => ({ parts: [profiles.arduinoUnoR3("U1"), sd], nets: [net("5V", ["U1.5V", "SD1.VCC"]), net("GND", ["U1.GND", "SD1.GND"]), ...Object.entries(m).map(([b, s]) => net(`${b}-${s}`, [`U1.${b}`, `SD1.${s}`]))] });

describe("spi-role-mismatch", () => {
  it("passes for correct SPI wiring on D10–D13", () => expect(hits(wire({ D13: "SCK", D11: "MOSI", D12: "MISO", D10: "CS" }), "spi-role-mismatch")).toHaveLength(0));
  it("blocks MOSI to MISO", () => expect(hits(wire({ D13: "SCK", D11: "MISO", D12: "MOSI", D10: "CS" }), "spi-role-mismatch")[0]?.severity).toBe("blocked"));
});
