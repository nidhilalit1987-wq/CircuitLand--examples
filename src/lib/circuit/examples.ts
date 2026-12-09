import { makePart, uid, type Kind, type Part, type Pt, type Wire } from "./model";
import { DEFAULT_SETTINGS } from "@/components/circuit/SidePanel";
import type { CircuitData } from "./library";

export type ExampleTopic = "Basics" | "Analog" | "Protection" | "Digital" | "Timers" | "Subcircuits";
export type ExampleLevel = "Beginner" | "Intermediate" | "Advanced";

export interface CircuitExample {
  slug: string;
  title: string;
  description: string;
  topic: ExampleTopic;
  level: ExampleLevel;
  advanced?: boolean;
  build: () => CircuitData;
}

export const EXAMPLE_TOPICS: ExampleTopic[] = ["Basics", "Analog", "Protection", "Digital", "Timers", "Subcircuits"];

const WL = 900e-9;

function part(kind: Kind, a: Pt, b?: Pt, extra: Partial<Part> = {}, props: Record<string, number> = {}): Part {
  const p = makePart(kind, a, WL);
  if (b) p.b = b;
  return { ...p, ...extra, props: { ...p.props, ...props } };
}
const wire = (from: Part, fromPin: number, to: Part, toPin: number): Wire => ({ id: uid(), from: { part: from.id, pin: fromPin }, to: { part: to.id, pin: toPin } });

function resistiveLoop(resistances: number[], parallel = false): CircuitData {
  const supply = part("vdc", { x: 0, y: 0 }, { x: 0, y: 8 }, {}, { v: 12 });
  const loads = resistances.map((r, i) => parallel
    ? part("resistor", { x: 5 + i * 5, y: 0 }, { x: 5 + i * 5, y: 8 }, {}, { r })
    : part("resistor", { x: i * 5, y: 0 }, { x: (i + 1) * 5, y: 0 }, {}, { r }));
  const wires = loads.flatMap((load) => parallel ? [wire(supply, 0, load, 0), wire(supply, 1, load, 1)] : []);
  const last = loads.at(-1);
  if (last && !parallel) wires.push(wire(last, 1, supply, 1));
  return { parts: [supply, ...loads], wires };
}

function filterCircuit(highPass: boolean, r: number, c: number, source: Kind = "vac"): CircuitData {
  const supply = part(source, { x: 0, y: 0 }, { x: 0, y: 8 }, {}, { v: 5, f: 5 });
  const series = part(highPass ? "capacitor" : "resistor", { x: 0, y: 0 }, { x: 7, y: 0 }, {}, highPass ? { c } : { r });
  const shunt = part(highPass ? "resistor" : "capacitor", { x: 7, y: 0 }, { x: 7, y: 8 }, {}, highPass ? { r } : { c });
  return { parts: [supply, series, shunt, part("probe", { x: 0, y: 0 }), part("probe", { x: 7, y: 0 })], wires: [wire(shunt, 1, supply, 1)] };
}

function gateCircuit(kind: Kind): CircuitData {
  const a = part("logicin", { x: 0, y: 0 }, undefined, { closed: true });
  const b = part("logicin", { x: 0, y: 5 }, undefined, { closed: false });
  const gate = part(kind, { x: 7, y: 2 });
  const out = part("logicout", { x: 13, y: 2 });
  return { parts: [a, b, gate, out], wires: [wire(a, 0, gate, 0), wire(b, 0, gate, 1), wire(gate, 2, out, 0)] };
}

function packagedCircuit(data: CircuitData, name: string): CircuitData {
  const chip = part("customsubcircuit", { x: 7, y: 12 }, undefined, { text: name, circuit: data });
  return { ...data, parts: [...data.parts, chip], view: { x: 30, y: 100, k: 0.7 }, st: { ...DEFAULT_SETTINGS, advanced: true } };
}

export const EXAMPLES: CircuitExample[] = [
  {
    slug: "led-basics",
    title: "Light an LED",
    description: "A battery, switch and current-limiting resistor driving an LED. Tap the switch to turn it on and off.",
    topic: "Basics",
    level: "Beginner",
    build: () => {
      const bat = part("battery", { x: 0, y: 0 }, { x: 0, y: 5 });
      const sw = part("switch", { x: 0, y: 0 }, { x: 5, y: 0 }, { closed: true });
      const res = part("resistor", { x: 5, y: 0 }, { x: 10, y: 0 }, {}, { r: 330 });
      const led = part("led", { x: 10, y: 0 }, { x: 10, y: 5 });
      return { parts: [bat, sw, res, led], wires: [wire(led, 1, bat, 1)] };
    },
  },
  {
    slug: "parallel-bulbs",
    title: "Parallel Bulbs",
    description: "Two bulbs wired in parallel share the full battery voltage. Delete one and the other stays lit.",
    topic: "Basics",
    level: "Beginner",
    build: () => {
      const bat = part("battery", { x: 0, y: 0 }, { x: 0, y: 6 }, {}, { v: 12 });
      const sw = part("switch", { x: 0, y: 0 }, { x: 5, y: 0 }, { closed: true });
      const b1 = part("bulb", { x: 5, y: 0 }, { x: 5, y: 6 }, {}, { p: 10 });
      const b2 = part("bulb", { x: 10, y: 0 }, { x: 10, y: 6 }, {}, { p: 10 });
      return { parts: [bat, sw, b1, b2], wires: [wire(b1, 1, bat, 1), wire(b1, 0, b2, 0), wire(b1, 1, b2, 1)] };
    },
  },
  {
    slug: "motor-speed",
    title: "Motor Speed Control",
    description: "A potentiometer in series with a DC motor. Select the pot and drag its slider to change the speed.",
    topic: "Basics",
    level: "Beginner",
    build: () => {
      const bat = part("battery", { x: 0, y: 0 }, { x: 0, y: 5 });
      const pot = part("potentiometer", { x: 0, y: 0 }, { x: 6, y: 0 }, {}, { r: 10 });
      const mot = part("motor", { x: 6, y: 0 }, { x: 6, y: 5 });
      return { parts: [bat, pot, mot], wires: [wire(mot, 1, bat, 1)] };
    },
  },
  {
    slug: "buzzer-alarm",
    title: "Doorbell Buzzer",
    description: "Close the switch to sound the buzzer. Change its frequency to hear a different tone.",
    topic: "Basics",
    level: "Beginner",
    build: () => {
      const bat = part("battery", { x: 0, y: 0 }, { x: 0, y: 5 });
      const sw = part("switch", { x: 0, y: 0 }, { x: 5, y: 0 }, { closed: false });
      const res = part("resistor", { x: 5, y: 0 }, { x: 10, y: 0 }, {}, { r: 100 });
      const bz = part("buzzer", { x: 10, y: 0 }, { x: 10, y: 5 });
      return { parts: [bat, sw, res, bz], wires: [wire(bz, 1, bat, 1)] };
    },
  },
  {
    slug: "voltage-divider",
    title: "Voltage Divider",
    description: "Two resistors split the supply voltage. The voltmeter reads the tap — try changing either resistor.",
    topic: "Analog",
    level: "Beginner",
    build: () => {
      const src = part("vdc", { x: 0, y: 0 }, { x: 0, y: 6 }, {}, { v: 9 });
      const r1 = part("resistor", { x: 0, y: 0 }, { x: 6, y: 0 }, {}, { r: 1e3 });
      const r2 = part("resistor", { x: 6, y: 0 }, { x: 6, y: 6 }, {}, { r: 2e3 });
      const vm = part("voltmeter", { x: 10, y: 0 }, { x: 10, y: 6 });
      return { parts: [src, r1, r2, vm], wires: [wire(r2, 1, src, 1), wire(r2, 0, vm, 0), wire(r2, 1, vm, 1)] };
    },
  },
  {
    slug: "rc-charging",
    title: "RC Charging Curve",
    description: "A capacitor charges through a resistor. Open the Scope to watch the exponential curve; toggle the switch to restart.",
    topic: "Analog",
    level: "Intermediate",
    build: () => {
      const bat = part("battery", { x: 0, y: 0 }, { x: 0, y: 5 });
      const sw = part("switch", { x: 0, y: 0 }, { x: 5, y: 0 }, { closed: true });
      const res = part("resistor", { x: 5, y: 0 }, { x: 10, y: 0 }, {}, { r: 1e3 });
      const cap = part("capacitor", { x: 10, y: 0 }, { x: 10, y: 5 }, {}, { c: 470e-6 });
      const probe = part("probe", { x: 10, y: 0 });
      return { parts: [bat, sw, res, cap, probe], wires: [wire(cap, 1, bat, 1)] };
    },
  },
  {
    slug: "half-wave-rectifier",
    title: "Half-Wave Rectifier",
    description: "An AC source, diode and smoothing capacitor turn alternating current into bumpy DC. Probe the output on the Scope.",
    topic: "Analog",
    level: "Intermediate",
    build: () => {
      const ac = part("vac", { x: 0, y: 0 }, { x: 0, y: 6 }, {}, { v: 9, f: 5 });
      const d = part("diode", { x: 0, y: 0 }, { x: 6, y: 0 });
      const cap = part("capacitor", { x: 6, y: 0 }, { x: 6, y: 6 }, {}, { c: 100e-6 });
      const load = part("resistor", { x: 10, y: 0 }, { x: 10, y: 6 }, {}, { r: 1e3 });
      const probe = part("probe", { x: 6, y: 0 });
      return { parts: [ac, d, cap, load, probe], wires: [wire(cap, 1, ac, 1), wire(cap, 0, load, 0), wire(cap, 1, load, 1)] };
    },
  },
  {
    slug: "fuse-overload",
    title: "Blow a Fuse",
    description: "A tiny load draws far more current than the 1 A fuse allows. Close the switch, watch it blow, then tap Replace.",
    topic: "Protection",
    level: "Beginner",
    build: () => {
      const bat = part("battery", { x: 0, y: 0 }, { x: 0, y: 5 });
      const fuse = part("fuse", { x: 0, y: 0 }, { x: 5, y: 0 }, {}, { imax: 1 });
      const sw = part("switch", { x: 5, y: 0 }, { x: 10, y: 0 }, { closed: false });
      const load = part("resistor", { x: 10, y: 0 }, { x: 10, y: 5 }, {}, { r: 2 });
      return { parts: [bat, fuse, sw, load], wires: [wire(load, 1, bat, 1)] };
    },
  },
  {
    slug: "breaker-trip",
    title: "Circuit Breaker",
    description: "Like a fuse, but resettable. Close the switch to pull 4 A through a 2 A breaker, then select it and tap Reset.",
    topic: "Protection",
    level: "Intermediate",
    build: () => {
      const bat = part("battery", { x: 0, y: 0 }, { x: 0, y: 5 }, {}, { v: 12 });
      const br = part("breaker", { x: 0, y: 0 }, { x: 5, y: 0 }, {}, { imax: 2 });
      const sw = part("switch", { x: 5, y: 0 }, { x: 10, y: 0 }, { closed: false });
      const load = part("resistor", { x: 10, y: 0 }, { x: 10, y: 5 }, {}, { r: 3 });
      return { parts: [bat, br, sw, load], wires: [wire(load, 1, bat, 1)] };
    },
  },
  {
    slug: "and-gate",
    title: "AND Gate Truth Table",
    description: "Two logic inputs feed an AND gate. Tap each input to toggle it and see when the output goes HIGH.",
    topic: "Digital",
    level: "Beginner",
    build: () => {
      const a = part("logicin", { x: 4, y: 1 }, undefined, { closed: true });
      const b = part("logicin", { x: 4, y: 5 }, undefined, { closed: false });
      const gate = part("andgate", { x: 10, y: 3 });
      const out = part("logicout", { x: 16, y: 3 });
      return { parts: [a, b, gate, out], wires: [wire(a, 0, gate, 0), wire(b, 0, gate, 1), wire(gate, 2, out, 0)] };
    },
  },
  {
    slug: "555-astable", title: "555 Astable Oscillator", topic: "Timers", level: "Intermediate",
    description: "A 555 with two timing resistors and a capacitor produces a continuous pulse train. The output drives an LED.",
    build: () => {
      const supply = part("vdc", { x: 0, y: 0 }, { x: 0, y: 12 }, {}, { v: 5 });
      const timer = part("timer555", { x: 10, y: 6 });
      const ra = part("resistor", { x: 14, y: 0 }, { x: 14, y: 3 }, {}, { r: 10000 });
      const rb = part("resistor", { x: 14, y: 3 }, { x: 14, y: 10 }, {}, { r: 47000 });
      const cap = part("capacitor", { x: 14, y: 10 }, { x: 14, y: 12 }, {}, { c: 10e-6 });
      const ctl = part("capacitor", { x: 5, y: 9 }, { x: 5, y: 12 }, {}, { c: 10e-9 });
      const r = part("resistor", { x: 18, y: 5 }, { x: 22, y: 5 }, {}, { r: 330 });
      const led = part("led", { x: 22, y: 5 }, { x: 22, y: 12 });
      const out = part("probe", { x: 18, y: 5 });
      const timing = part("probe", { x: 14, y: 10 });
      return { parts: [supply, timer, ra, rb, cap, ctl, r, led, out, timing], view: { x: 30, y: 120, k: 0.6 }, wires: [
        wire(supply, 0, timer, 7), wire(supply, 0, timer, 3), wire(supply, 0, ra, 0),
        wire(supply, 1, timer, 0), wire(supply, 1, cap, 1), wire(supply, 1, ctl, 1), wire(supply, 1, led, 1),
        wire(ra, 1, timer, 6), wire(cap, 0, timer, 1), wire(cap, 0, timer, 5), wire(ctl, 0, timer, 4), wire(timer, 2, r, 0),
      ] };
    },
  },
  {
    slug: "sr-memory", title: "SR Latch Memory", topic: "Digital", level: "Intermediate",
    description: "Set and reset inputs store one bit. Set HIGH, then LOW: the output remembers its state.",
    build: () => {
      const set = part("logicin", { x: 0, y: 0 }, undefined, { closed: false });
      const reset = part("logicin", { x: 0, y: 5 }, undefined, { closed: false });
      const latch = part("srlatch", { x: 7, y: 2 });
      const out = part("logicout", { x: 13, y: 3 });
      return { parts: [set, reset, latch, out], wires: [wire(set, 0, latch, 0), wire(reset, 0, latch, 1), wire(latch, 3, out, 0)] };
    },
  },
  {
    slug: "rc-low-pass", title: "RC Low-Pass Filter", topic: "Analog", level: "Intermediate",
    description: "A square-wave input is smoothed by an RC filter. Compare the input and output probes on the Scope.",
    build: () => {
      const src = part("square", { x: 0, y: 0 }, { x: 0, y: 6 }, {}, { v: 5, f: 5 });
      const r = part("resistor", { x: 0, y: 0 }, { x: 7, y: 0 }, {}, { r: 1000 });
      const c = part("capacitor", { x: 7, y: 0 }, { x: 7, y: 6 }, {}, { c: 47e-6 });
      return { parts: [src, r, c, part("probe", { x: 0, y: 0 }), part("probe", { x: 7, y: 0 })], wires: [wire(c, 1, src, 1)] };
    },
  },
  ...(["andgate", "xorgate"] as const).map((kind): CircuitExample => ({
    slug: `${kind}-subcircuit`, title: kind === "andgate" ? "AND Subcircuit" : "XOR Subcircuit", topic: "Subcircuits", level: "Advanced", advanced: true,
    description: kind === "andgate" ? "A packaged two-input AND circuit with its wired internal board." : "A packaged XOR circuit with its wired internal board.",
    build: () => {
      const a = part("logicin", { x: 0, y: 0 }, undefined, { closed: true });
      const b = part("logicin", { x: 0, y: 4 }, undefined, { closed: false });
      const gate = part(kind, { x: 7, y: 2 });
      const out = part("logicout", { x: 13, y: 2 });
      const data = { parts: [a, b, gate, out], wires: [wire(a, 0, gate, 0), wire(b, 0, gate, 1), wire(gate, 2, out, 0)] };
      const chip = part("customsubcircuit", { x: 7, y: 8 }, undefined, { text: kind === "andgate" ? "AND module" : "XOR module", circuit: data });
      return { parts: [...data.parts, chip], wires: data.wires, view: { x: 30, y: 120, k: 0.9 }, st: { ...DEFAULT_SETTINGS, advanced: true } };
    },
  })),
  ...([
    ["single-resistor", "Ohm’s Law", [1000], false, "A 12 V supply across 1 kΩ produces 12 mA. Change resistance to compare voltage and current."],
    ["series-resistors", "Series Resistors", [1000, 2000], false, "Two resistors carry the same current while sharing the 12 V supply."],
    ["parallel-resistors", "Parallel Resistors", [1000, 2000], true, "Two parallel branches share 12 V and draw different currents."],
    ["three-series-resistors", "Three-Resistor Ladder", [1000, 2000, 3000], false, "Three unequal resistors divide the supply into three voltage drops."],
    ["three-parallel-resistors", "Three Parallel Branches", [1000, 2000, 3000], true, "Compare branch currents through three resistors connected to a common supply."],
  ] as const).map(([slug, title, values, parallel, description]): CircuitExample => ({
    slug, title, description, topic: "Basics", level: "Beginner", build: () => resistiveLoop([...values], parallel),
  })),
  ...([
    ["rc-high-pass", "RC High-Pass Filter", true, 1000, 10e-6, "vac", "A series capacitor blocks DC and passes changes to the load resistor."],
    ["rc-edge-detector", "RC Edge Detector", true, 1000, 1e-6, "square", "Square-wave edges become short positive and negative output pulses."],
    ["rc-integrator", "RC Integrator", false, 10000, 100e-6, "square", "A long RC time constant averages a square wave into a slowly changing voltage."],
    ["rc-fast-filter", "Fast RC Low-Pass", false, 1000, 1e-6, "vac", "A small capacitor gives a short time constant; compare the two scope probes."],
    ["rc-slow-filter", "Slow RC Low-Pass", false, 10000, 47e-6, "vac", "A larger time constant attenuates the 5 Hz input more strongly."],
  ] as const).map(([slug, title, highPass, r, c, source, description]): CircuitExample => ({
    slug, title, description, topic: "Analog", level: "Intermediate", build: () => filterCircuit(highPass, r, c, source),
  })),
  ...([
    ["unsmoothed-rectifier", "Unsmoothed Rectifier", "diode", 0, "A diode passes only positive half-cycles into a resistive load."],
    ["schottky-rectifier", "Schottky Rectifier", "schottky", 100e-6, "Compare a Schottky diode’s forward drop with the ordinary half-wave rectifier."],
    ["large-cap-rectifier", "Low-Ripple Rectifier", "diode", 1000e-6, "A larger reservoir capacitor holds the output up between positive half-cycles."],
  ] as const).map(([slug, title, kind, capacitance, description]): CircuitExample => ({
    slug, title, description, topic: "Analog", level: "Intermediate", build: () => {
      const supply = part("vac", { x: 0, y: 0 }, { x: 0, y: 8 }, {}, { v: 9, f: 5 });
      const diode = part(kind, { x: 0, y: 0 }, { x: 7, y: 0 });
      const load = part("resistor", { x: 7, y: 0 }, { x: 7, y: 8 }, {}, { r: 1000 });
      const data: CircuitData = { parts: [supply, diode, load, part("probe", { x: 7, y: 0 })], wires: [wire(load, 1, supply, 1)] };
      if (capacitance > 0) {
        const cap = part("capacitor", { x: 12, y: 0 }, { x: 12, y: 8 }, {}, { c: capacitance });
        data.parts.push(cap); data.wires.push(wire(cap, 0, load, 0), wire(cap, 1, supply, 1));
      }
      return data;
    },
  })),
  ...([
    ["orgate", "OR", "Either input HIGH makes the output HIGH."],
    ["nandgate", "NAND", "The output is LOW only when both inputs are HIGH."],
    ["norgate", "NOR", "The output is HIGH only when both inputs are LOW."],
    ["xorgate", "XOR", "The output is HIGH when the two inputs differ."],
    ["xnorgate", "XNOR", "The output is HIGH when the two inputs match."],
  ] as const).flatMap(([kind, name, description]): CircuitExample[] => [
    { slug: `${kind}-truth-table`, title: `${name} Gate Truth Table`, description, topic: "Digital", level: "Beginner", build: () => gateCircuit(kind) },
    { slug: `${kind}-packaged-module`, title: `${name} Logic Module`, description: `A packaged ${name} gate with two inputs, an output and connected internal wiring.`, topic: "Subcircuits", level: "Advanced", advanced: true, build: () => packagedCircuit(gateCircuit(kind), `${name} module`) },
  ]),
  ...([true, false] as const).map((highPass): CircuitExample => ({
    slug: highPass ? "high-pass-module" : "low-pass-module", title: highPass ? "High-Pass Filter Module" : "Low-Pass Filter Module",
    description: "A packaged RC filter with input and output probes and a complete internal circuit.",
    topic: "Subcircuits", level: "Advanced", advanced: true,
    build: () => packagedCircuit(filterCircuit(highPass, 1000, 47e-6), highPass ? "High-pass RC" : "Low-pass RC"),
  })),
  ...([
    ["555-fast-blinker", "555 Fast LED Blinker", 10000, 10000, 10e-6, "Shorter timing resistance produces a faster LED pulse train."],
    ["555-slow-blinker", "555 Slow LED Blinker", 10000, 100000, 10e-6, "A longer discharge path slows the LED flashes."],
    ["555-high-duty", "555 High-Duty Oscillator", 100000, 10000, 10e-6, "A larger charging resistor keeps the output HIGH for most of each cycle."],
  ] as const).map(([slug, title, ra, rb, c, description]): CircuitExample => ({
    slug, title, description, topic: "Timers", level: "Intermediate", build: () => {
      const base = EXAMPLES.find((example) => example.slug === "555-astable");
      if (!base) throw new Error("Missing astable circuit template");
      const data = base.build();
      for (const p of data.parts) {
        if (p.kind === "resistor" && p.a.x === 14) p.props["r"] = p.a.y === 0 ? ra : rb;
        if (p.kind === "capacitor" && p.a.x === 14) p.props["c"] = c;
      }
      return data;
    },
  })),
  ...([false, true] as const).map((ac): CircuitExample => ({
    slug: ac ? "rl-ac-filter" : "rl-current-rise", title: ac ? "RL AC Low-Pass" : "RL Current Rise",
    description: ac ? "A series inductor reduces rapid current changes through a resistive load." : "A DC step drives current through a resistor and inductor; watch the current settle.",
    topic: "Analog", level: "Intermediate", build: () => {
      const supply = part(ac ? "vac" : "vdc", { x: 0, y: 0 }, { x: 0, y: 8 }, {}, { v: 5, f: 5 });
      const coil = part("inductor", { x: 0, y: 0 }, { x: 7, y: 0 }, {}, { l: 1 });
      const load = part("resistor", { x: 7, y: 0 }, { x: 7, y: 8 }, {}, { r: 100 });
      return { parts: [supply, coil, load, part("probe", { x: 7, y: 0 })], wires: [wire(load, 1, supply, 1)] };
    },
  })),
];

export function findExample(slug: string): CircuitExample | undefined {
  return EXAMPLES.find((e) => e.slug === slug);
}
