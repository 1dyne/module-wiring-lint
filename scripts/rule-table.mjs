// Prints the README rule table from RULES (run after `npm run build`).
import { RULES } from "../dist/index.js";
const sev = {
  "duplicate-ref": "blocked", "unknown-pin": "blocked", "pin-multiple-nets": "blocked / warning", "single-member-net": "warning", "required-pin-unconnected": "blocked",
  "supply-voltage-range": "blocked (over) / warning (under)", "power-rail-mixing": "blocked", "power-ground-short": "blocked / warning", "power-without-ground": "blocked / warning",
  "no-common-ground": "blocked", "ground-via-gpio": "warning", "output-on-power-net": "blocked", "logic-level-mismatch": "blocked", "logic-high-too-low": "warning", "output-contention": "blocked",
  "i2c-sda-scl-swapped": "blocked", "i2c-missing-pullup": "warning", "i2c-pullup-overvoltage": "blocked", "i2c-pullup-value": "warning", "i2c-address-conflict": "blocked / warning",
  "uart-not-crossed": "blocked", "spi-role-mismatch": "blocked", "peripheral-pin-capability": "blocked (fixed-pin board) / info (any-pin board)", "adc-pin-capability": "blocked",
  "pwm-pin-capability": "warning", "input-only-pin-output": "blocked", "strapping-pin-use": "warning", "flash-pin-use": "blocked", "usb-pin-use": "warning", "console-uart-pin-use": "info",
  "adc2-wifi-conflict": "blocked (ESP32) / warning (S2/S3)", "firmware-pin-conflict": "blocked", "firmware-wiring-mismatch": "warning / info", "gpio-overcurrent": "blocked",
  "rail-overcurrent": "blocked / info (> 80 %)", "supply-overcurrent": "blocked", "inductive-load-on-gpio": "blocked", "inductive-load-no-flyback": "warning", "motor-on-board-rail": "warning",
  "led-no-series-resistor": "blocked", "led-resistor-value": "blocked / warning / info", "bridge-amp-headroom": "warning", "load-cell-wiring": "blocked / warning / info", "part-data-unknown": "info",
};
console.log("| # | id | title | severity | source |\n|---|---|---|---|---|");
RULES.forEach((r, i) => console.log(`| ${i + 1} | \`${r.id}\` | ${r.title} | ${sev[r.id] ?? "?"} | ${r.assumption ? "**assumption** — " : ""}${(r.source ?? "no published threshold").replace(/\|/g, "\\|")} |`));
