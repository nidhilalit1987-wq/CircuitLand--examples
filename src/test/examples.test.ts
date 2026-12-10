import { describe, expect, it } from "vitest";
import { EXAMPLES, findExample } from "@/lib/circuit/examples";
import { PART_GROUP } from "@/lib/circuit/catalog";
import { KINDS, pins } from "@/lib/circuit/model";
import { commit, step, type SimState } from "@/lib/circuit/solver";

describe("requested parts organization", () => {
  it.each(["srlatch", "tflipflop", "dflipflop", "jkflipflop"] as const)("places %s in Memory", (kind) => {
    expect(PART_GROUP[kind]).toBe("memory");
    expect(KINDS[kind].category).toBe("Memory");
  });
  it("places 555 in ICs", () => {
    expect(KINDS.timer555.category).toBe("ICs");
    expect(PART_GROUP.timer555).toBe("analog");
  });
});

describe("example circuits", () => {
  it("adds 30 examples to the original 15 without duplicate slugs", () => {
    expect(EXAMPLES).toHaveLength(15 + 30);
    expect(new Set(EXAMPLES.map((example) => example.slug)).size).toBe(45);
  });

  it.each(EXAMPLES.map((example) => [example.slug, example] as const))("%s has valid wires and fresh copies", (_, example) => {
    const data = example.build();
    const copy = example.build();
    expect(data.parts.length).toBeGreaterThan(0);
    expect(copy.parts.map((p) => p.id)).not.toEqual(data.parts.map((p) => p.id));
    for (const w of data.wires) {
      for (const end of [w.from, w.to]) {
        const p = data.parts.find((p) => p.id === end.part);
        expect(p).toBeDefined();
        if (!p) throw new Error("Missing part");
        expect(pins(p)[end.pin]).toBeDefined();
      }
    }
  });

  it("555 astable produces repeated pulses from its RC network", () => {
    const data = findExample("555-astable")?.build();
    if (!data) throw new Error("Missing 555 example");
    const timer = data.parts.find((p) => p.kind === "timer555");
    const cap = data.parts.find((p) => p.kind === "capacitor" && p.props["c"] === 10e-6);
    if (!timer || !cap) throw new Error("Missing timing parts");
    let sim: SimState = { t: 0, vPrev: {}, iPrev: {} };
    let high = false, transitions = 0, min = 5, max = 0;
    for (let i = 0; i < 2500; i++) {
      const result = step(data.parts, data.wires, { realistic: false, dt: 0.002 }, sim);
      expect(result.singular).toBe(false);
      const output = result.pinV[`${timer.id}:2`] ?? 0;
      if (output > 0.5) expect(output).toBeGreaterThan(4.5);
      const nextHigh = output > 2.5;
      if (nextHigh !== high) transitions++;
      high = nextHigh;
      min = Math.min(min, output); max = Math.max(max, output);
      sim = commit(data.parts, result, { realistic: false, dt: 0.002 }, sim);
    }
    expect(min).toBeLessThan(0.5);
    expect(max).toBeGreaterThan(4.5);
    expect(transitions).toBeGreaterThanOrEqual(8);
    expect(sim.vPrev[cap.id]).toBeGreaterThan(1.5);
    expect(sim.vPrev[cap.id]).toBeLessThan(3.5);
  });

  it("Advanced subcircuit examples open in Advanced mode with wired internals", () => {
    const examples = EXAMPLES.filter((e) => e.topic === "Subcircuits");
    expect(examples.length).toBeGreaterThanOrEqual(2);
    for (const example of examples) {
      const data = example.build();
      expect(example.advanced).toBe(true);
      expect(data.st?.advanced).toBe(true);
      const chip = data.parts.find((p) => p.kind === "customsubcircuit");
      expect(chip?.circuit?.wires.length).toBeGreaterThan(0);
      for (const wire of chip?.circuit?.wires ?? []) {
        expect(chip?.circuit?.parts.some((p) => p.id === wire.from.part)).toBe(true);
        expect(chip?.circuit?.parts.some((p) => p.id === wire.to.part)).toBe(true);
      }
    }
  });

  it.each(EXAMPLES.map((example) => [example.slug, example] as const))("%s runs without a singular circuit", (_, example) => {
    const data = example.build();
    let sim: SimState = { t: 0, vPrev: {}, iPrev: {} };
    for (let i = 0; i < 20; i++) {
      const result = step(data.parts, data.wires, { realistic: false, dt: 0.002 }, sim);
      expect(result.singular).toBe(false);
      expect(Object.values(result.pinV).every(Number.isFinite)).toBe(true);
      sim = commit(data.parts, result, { realistic: false, dt: 0.002 }, sim);
    }
  });

  it("SR memory retains its state after Set goes LOW and clears on Reset", () => {
    const data = findExample("sr-memory")?.build();
    if (!data) throw new Error("Missing memory example");
    const [set, reset, latch] = data.parts;
    if (!set || !reset || !latch) throw new Error("Missing latch parts");
    let sim: SimState = { t: 0, vPrev: {}, iPrev: {} };
    const run = () => {
      const result = step(data.parts, data.wires, { realistic: false, dt: 0.001 }, sim);
      sim = commit(data.parts, result, { realistic: false, dt: 0.001 }, sim);
      return result.pinV[`${latch.id}:3`] ?? 0;
    };
    set.closed = true;
    expect(run()).toBeGreaterThan(4.9);
    set.closed = false;
    expect(run()).toBeGreaterThan(4.9);
    expect(run()).toBeGreaterThan(4.9);
    reset.closed = true;
    expect(run()).toBeLessThan(0.1);
  });
});