import { describe, expect, it } from "vitest";
import { espWithSensor, hits, net, profiles, sensor33 } from "./helpers.js";

describe("flash-pin-use", () => {
  it("passes on GPIO16 of a WROOM board (no PSRAM)", () => expect(hits(espWithSensor([net("A", ["U1.GPIO16", "S1.OUT"])]), "flash-pin-use")).toHaveLength(0));
  it("blocks GPIO6–11", () => expect(hits(espWithSensor([net("A", ["U1.GPIO9", "S1.OUT"])]), "flash-pin-use")[0]?.severity).toBe("blocked"));
  it("blocks GPIO16 on a PSRAM (WROVER) board", () => {
    const input = { parts: [profiles.esp32Devkit("U1", { psram: true }), sensor33()], nets: [net("GND", ["U1.GND", "S1.GND"]), net("A", ["U1.GPIO16", "S1.OUT"])] };
    expect(hits(input, "flash-pin-use")[0]?.severity).toBe("blocked");
  });
});
