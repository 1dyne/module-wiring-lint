import { hasAny } from "../model.js";
import type { Rule } from "../rule.js";
import { SRC } from "../sources.js";

// A signal output tied to a supply or ground rail: when the output switches the other way it shorts the rail.
export const outputOnPowerNet: Rule = {
  info: { id: "output-on-power-net", title: "Signal pin tied to a supply or ground rail", source: SRC.circuitBasics + " (an output driving against a rail is a short)", assumption: false },
  run({ a, report }) {
    for (const net of a.nets.filter((n) => n.kind !== "signal")) {
      for (const e of net.ends) {
        if (!e.part || !e.pin) continue;
        const moduleOut = e.part.kind !== "board" && hasAny(e.pin, ["digital-out", "uart-tx", "analog-out", "spi-miso"]);
        const fw = a.firmwareOf(e.key);
        const boardOut = e.part.kind === "board" && fw.some((u) => ["digital-out", "pwm", "dac", "uart-tx", "spi-sck", "spi-mosi", "spi-cs"].includes(u));
        if (!moduleOut && !boardOut) continue;
        report({ severity: "blocked", affected: [e.key, net.name], variant: "tied", params: { pin: e.key, net: net.name }, evidence: `${e.key} (${moduleOut ? e.pin.roles.join("/") : `firmware ${fw.join(", ")}`}) is on ${net.kind} net ${net.name}` });
      }
    }
  },
};
