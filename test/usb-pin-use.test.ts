import { describe, expect, it } from "vitest";
import { hits, net, pin, profiles, sensor33 } from "./helpers.js";

// The ATOMS3 Lite does not expose GPIO19/20, so build an S3 board with them.
const s3 = () => { const b = profiles.atomS3Lite("U1"); b.pins.push(pin("G19", ["gpio", "usb"], { note: "USB D−" }), pin("G20", ["gpio", "usb"], { note: "USB D+" })); return b; };

describe("usb-pin-use", () => {
  it("passes on G5", () => expect(hits({ parts: [s3(), sensor33()], nets: [net("GND", ["U1.GND", "S1.GND"]), net("A", ["U1.G5", "S1.OUT"])] }, "usb-pin-use")).toHaveLength(0));
  it("warns on G19", () => expect(hits({ parts: [s3(), sensor33()], nets: [net("GND", ["U1.GND", "S1.GND"]), net("A", ["U1.G19", "S1.OUT"])] }, "usb-pin-use")[0]?.severity).toBe("warning"));
});
