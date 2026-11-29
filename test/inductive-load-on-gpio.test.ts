import { describe, expect, it } from "vitest";
import { hits, mod, net, profiles } from "./helpers.js";

const motor = mod("M1", [["+", ["passive"]], ["-", ["passive"]]], { kind: "motor" });
const driver = mod("DRV", [["VM", ["power-in"]], ["GND", ["ground"]], ["IN1", ["pwm-in"]], ["OUT1", ["passive"]], ["OUT2", ["passive"]]], { kind: "motor-driver" });

describe("inductive-load-on-gpio", () => {
  it("passes through a motor driver", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1"), motor, driver], nets: [net("IN", ["U1.GPIO13", "DRV.IN1"]), net("M+", ["DRV.OUT1", "M1.+"]), net("M-", ["DRV.OUT2", "M1.-"]), net("GND", ["U1.GND", "DRV.GND"])] }, "inductive-load-on-gpio")).toHaveLength(0);
  });
  it("blocks a motor on a GPIO", () => {
    expect(hits({ parts: [profiles.esp32Devkit("U1"), motor], nets: [net("M+", ["U1.GPIO13", "M1.+"]), net("GND", ["U1.GND", "M1.-"])] }, "inductive-load-on-gpio")[0]?.severity).toBe("blocked");
  });
});
