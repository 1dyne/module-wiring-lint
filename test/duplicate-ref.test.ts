import { describe, expect, it } from "vitest";
import { espWithSensor, hits, sensor33 } from "./helpers.js";

describe("duplicate-ref", () => {
  it("passes with unique refs", () => expect(hits(espWithSensor(), "duplicate-ref")).toHaveLength(0));
  it("blocks two parts with the same ref", () => {
    const input = espWithSensor([], [sensor33("S1")]);
    expect(hits(input, "duplicate-ref")[0]?.severity).toBe("blocked");
  });
});
