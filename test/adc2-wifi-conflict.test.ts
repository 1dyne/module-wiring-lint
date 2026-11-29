import { describe, expect, it } from "vitest";
import { hits, profiles, skips } from "./helpers.js";

const fw = (pin: string, wifi?: boolean) => ({ parts: [profiles.esp32Devkit("U1")], nets: [], firmware: [{ pin: `U1.${pin}`, use: "adc" as const }], ...(wifi == null ? {} : { radios: { wifi } }) });

describe("adc2-wifi-conflict", () => {
  it("passes for ADC1 with Wi-Fi", () => expect(hits(fw("GPIO34", true), "adc2-wifi-conflict")).toHaveLength(0));
  it("passes for ADC2 without Wi-Fi", () => expect(hits(fw("GPIO25", false), "adc2-wifi-conflict")).toHaveLength(0));
  it("blocks ADC2 with Wi-Fi on classic ESP32", () => expect(hits(fw("GPIO25", true), "adc2-wifi-conflict")[0]?.severity).toBe("blocked"));
  it("skips when Wi-Fi use is unknown", () => expect(skips(fw("GPIO25"), "adc2-wifi-conflict")).toHaveLength(1));
});
