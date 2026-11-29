import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RULES } from "../src/index.js";
import { en } from "../src/messages/en.js";
import { ko } from "../src/messages/ko.js";

const here = new URL(".", import.meta.url);
const src = new URL("../src/", import.meta.url);

describe("rule metadata", () => {
  it("ids are unique kebab-case", () => {
    const ids = RULES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it("every rule has a source, or is marked as an assumption", () => {
    for (const r of RULES) expect(r.source !== null || r.assumption, r.id).toBe(true);
    for (const r of RULES.filter((x) => !x.assumption)) expect(r.source && r.source.length > 10, r.id).toBe(true);
  });
  it("every rule has its own test file", () => {
    const files = new Set(readdirSync(here));
    for (const r of RULES) expect(files.has(`${r.id}.test.ts`), r.id).toBe(true);
  });
  it("every rule has its own source file", () => {
    const files = new Set(readdirSync(new URL("rules/", src)));
    for (const r of RULES) expect(files.has(`${r.id}.ts`), r.id).toBe(true);
  });
  it("ko and en catalogs cover the same rules and variants", () => {
    expect(Object.keys(ko).sort()).toEqual(Object.keys(en).sort());
    for (const id of Object.keys(en) as Array<keyof typeof en>) expect(Object.keys(ko[id]).sort(), id).toEqual(Object.keys(en[id]).sort());
    for (const r of RULES) expect(Object.keys(en), r.id).toContain(r.id);
  });
  it("Korean messages use 해요체 (no 반말 sentence endings)", () => {
    const p = new Proxy({}, { get: (_t, k) => `«${String(k)}»` }) as Record<string, string>;
    for (const [id, variants] of Object.entries(ko)) for (const [v, t] of Object.entries(variants)) {
      const text = [t.m(p), "fix" in t && t.fix ? t.fix(p) : ""].join(" ");
      expect(text, `${id}.${v}`).not.toMatch(/(한다|이다|된다|없다|있다)[.\s]/);
    }
  });
  it("source code uses no Node-only APIs and has no runtime dependencies", () => {
    const walk = (u: URL): string[] => readdirSync(u, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(new URL(`${d.name}/`, u)) : [new URL(d.name, u).pathname]));
    for (const f of walk(src)) {
      const text = readFileSync(f, "utf8");
      expect(text, f).not.toMatch(/from "node:|require\(|process\.|Buffer\.|__dirname|Date\.now|Math\.random/);
    }
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    expect(pkg.dependencies ?? {}).toEqual({});
  });
});
