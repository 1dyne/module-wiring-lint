// Regenerates examples/sam-scale.json from the profiles (run after `npm run build`).
// Circuit: vibe-forge apps/web/lib/bench/sam-seed.json → submit_circuit (branch ccr-505013f6-thg4vf).
import { writeFileSync } from "node:fs";
import { profiles } from "../dist/index.js";

const u1 = { ...profiles.atomS3Lite("U1"), label: "ATOMS3 Lite" };
const hx = { ...profiles.hx711Module("HX1"), label: "HX711 앰프" };
const lc = profiles.loadCell4Wire("LC1", { whiteIs: "sig-" });
lc.model = "5 kg bar load cell (4-wire)";
lc.label = "로드셀";
lc.notes = [...lc.notes, "Colour → terminal mapping (white = A−, green = A+) as wired in the Samantha build (vibe-forge part card loadcell-bar-5kg, photo 2026-11-27)."];

const input = {
  schema: "module-wiring-lint/1",
  about: "Samantha stock scale (셈 SAM): M5Stack ATOMS3 Lite + HX711 module + 5 kg bar load cell. Converted from vibe-forge apps/web/lib/bench/sam-seed.json (submit_circuit), branch ccr-505013f6-thg4vf. HX711 GND is taken from G7 driven LOW, and the HX711 runs at 3.3 V — both are the seed's own stated assumptions.",
  supply: { kind: "usb", voltage: 5, feeds: "U1.5V" },
  radios: { wifi: false, bluetooth: true },
  parts: [u1, hx, lc],
  nets: [
    { name: "3V3", kind: "power", members: ["U1.3V3", "HX1.VCC"] },
    { name: "GND(G7 대용)", kind: "ground", members: ["U1.G7", "HX1.GND"] },
    { name: "HX_SCK", kind: "signal", members: ["U1.G5", "HX1.SCK"] },
    { name: "HX_DT", kind: "signal", members: ["U1.G6", "HX1.DT"] },
    { name: "E+", kind: "signal", members: ["HX1.E+", "LC1.RED"] },
    { name: "E-", kind: "signal", members: ["HX1.E-", "LC1.BLK"] },
    { name: "A-", kind: "signal", members: ["HX1.A-", "LC1.WHT"] },
    { name: "A+", kind: "signal", members: ["HX1.A+", "LC1.GRN"] },
  ],
  firmware: [
    { pin: "U1.G5", use: "digital-out", label: "HX_SCK" },
    { pin: "U1.G6", use: "digital-in", label: "HX_DT" },
    { pin: "U1.G7", use: "ground-low", label: "HX_GND" },
    { pin: "U1.G35", use: "digital-out", label: "LED" },
  ],
};
writeFileSync(new URL("../examples/sam-scale.json", import.meta.url), JSON.stringify(input, null, 2) + "\n");
console.log("wrote examples/sam-scale.json");
