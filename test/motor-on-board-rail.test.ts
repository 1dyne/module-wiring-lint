import { describe, expect, it } from "vitest";
import { hits, mod, net, pin, profiles } from "./helpers.js";

const servo = mod("M1", [["V+", ["power-in"]], ["GND", ["ground"]], ["SIG", ["pwm-in"]]], { kind: "motor", hasDriver: true, flybackBuiltIn: true });
const psu = mod("PS1", [pin("+5V", ["power-out"], { voltage: 5 }), pin("GND", ["ground"])], { kind: "regulator" });

describe("motor-on-board-rail", () => {
  it("passes with a separate supply and shared ground", () => {
    expect(hits({ parts: [profiles.arduinoUnoR3("U1"), servo, psu], nets: [net("VM", ["PS1.+5V", "M1.V+"]), net("GND", ["U1.GND", "PS1.GND", "M1.GND"]), net("SIG", ["U1.D9", "M1.SIG"])] }, "motor-on-board-rail")).toHaveLength(0);
  });
  it("warns when the servo hangs off the board's 5V pin", () => {
    expect(hits({ parts: [profiles.arduinoUnoR3("U1"), servo], nets: [net("5V", ["U1.5V", "M1.V+"]), net("GND", ["U1.GND", "M1.GND"]), net("SIG", ["U1.D9", "M1.SIG"])] }, "motor-on-board-rail")[0]?.severity).toBe("warning");
  });
});
