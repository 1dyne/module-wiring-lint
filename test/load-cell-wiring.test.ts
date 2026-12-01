import { describe, expect, it } from "vitest";
import { hits, net, profiles } from "./helpers.js";

const wire = (map: Record<string, string>) => ({
  parts: [profiles.hx711Module("HX1"), profiles.loadCell4Wire("LC1")],
  nets: Object.entries(map).map(([amp, cell]) => net(amp, [`HX1.${amp}`, `LC1.${cell}`])),
});

describe("load-cell-wiring", () => {
  it("passes with Red E+, Black E−, White A−, Green A+ (SparkFun product page)", () => expect(hits(wire({ "E+": "RED", "E-": "BLK", "A-": "WHT", "A+": "GRN" }), "load-cell-wiring")).toHaveLength(0));
  it("blocks excitation on a signal terminal", () => expect(hits(wire({ "E+": "WHT", "E-": "BLK", "A+": "RED", "A-": "GRN" }), "load-cell-wiring").some((f) => f.severity === "blocked")).toBe(true));
  it("warns for swapped excitation", () => expect(hits(wire({ "E+": "BLK", "E-": "RED", "A-": "WHT", "A+": "GRN" }), "load-cell-wiring")[0]?.severity).toBe("warning"));
  it("only informs for a swapped signal pair (reading goes negative)", () => expect(hits(wire({ "E+": "RED", "E-": "BLK", "A+": "WHT", "A-": "GRN" }), "load-cell-wiring").every((f) => f.severity === "info")).toBe(true));
});
