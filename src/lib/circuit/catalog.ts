import type { Kind } from "./model";

/**
 * Browsing taxonomy for the parts library. Kept separate from KindDef.category,
 * which the solver and workspace use for behaviour (e.g. "Switches" toggle on tap).
 */
export type GroupId =
  | "power" | "signals" | "passive" | "protection" | "diodes" | "displays" | "transistors"
  | "memory" | "switches" | "analog" | "logic" | "digital" | "sensors" | "meters" | "outputs" | "annotations" | "subcircuits";

export interface PartGroup { id: GroupId; label: string; blurb: string }

export const PART_GROUPS: PartGroup[] = [
  { id: "power", label: "Power & Sources", blurb: "Batteries, supplies, ground and controlled sources" },
  { id: "signals", label: "Signal Generators", blurb: "AC, waveforms, oscillators and modulated sources" },
  { id: "passive", label: "Passive", blurb: "Resistors, capacitors, inductors and transformers" },
  { id: "protection", label: "Protection & Nonlinear", blurb: "Fuses, breakers, varistors and memristors" },
  { id: "diodes", label: "Diodes", blurb: "Rectifiers, zeners and specialty diodes" },
  { id: "displays", label: "LEDs & Displays", blurb: "LEDs, segment displays and bar graphs" },
  { id: "transistors", label: "Transistors & Tubes", blurb: "BJTs, FETs, thyristors and vacuum tubes" },
  { id: "switches", label: "Switches & Relays", blurb: "Toggle, multi-pole, analog and relay switches" },
  { id: "analog", label: "ICs", blurb: "Op-amps, comparators, regulators and timers" },
  { id: "logic", label: "Logic Gates & I/O", blurb: "Gates, logic inputs, outputs and clocks" },
  { id: "memory", label: "Memory", blurb: "Latches, flip-flops, counters and shift registers" },
  { id: "digital", label: "Digital Blocks", blurb: "Adders, multiplexers, decoders and buses" },
  { id: "sensors", label: "Sensors", blurb: "Real-world inputs from your device's hardware" },
  { id: "meters", label: "Meters & Probes", blurb: "Measure voltage, current, power and waveforms" },
  { id: "outputs", label: "Outputs", blurb: "Motors, bulbs, buzzers and speakers" },
  { id: "annotations", label: "Annotations", blurb: "Labels and frames to document your board" },
  { id: "subcircuits", label: "Subcircuits", blurb: "Package your own circuits as chips" },
];

export const PART_GROUP: Record<Kind, GroupId> = {
  vdc: "power", battery: "power", idc: "power", rail: "power", solar: "power", ground: "power", chassis: "power",
  chargepump: "power", vcvs: "power", vccs: "power", ccvs: "power", cccs: "power",

  vac: "signals", square: "signals", triangle: "signals", sawtooth: "signals", pulse: "signals", vfunc: "signals",
  ifunc: "signals", acsweep: "signals", noise: "signals", am: "signals", fm: "signals", wobbulator: "signals",
  crystal: "signals", oscillator: "signals",

  resistor: "passive", capacitor: "passive", pcap: "passive", inductor: "passive", potentiometer: "passive",
  coupledinductors: "passive", transmissionline: "passive", gyrator: "passive", transformer: "passive",
  tappedtransformer: "passive", customtransformer: "passive",

  fuse: "protection", breaker: "protection", thermistor: "protection", varistor: "protection", memristor: "protection",
  sparkgap: "protection", limiter: "protection",

  diode: "diodes", zener: "diodes", schottky: "diodes", bridge: "diodes", varactor: "diodes", tunnel: "diodes",
  pindiode: "diodes", tvs: "diodes", avalanche: "diodes", steprecovery: "diodes", shockley: "diodes",
  constantcurrent: "diodes", laserdiode: "diodes",

  led: "displays", rgbled: "displays", ledmatrix: "displays", sevenseg: "displays", fourteenseg: "displays", bargraph: "displays",

  npn: "transistors", pnp: "transistors", nmos: "transistors", pmos: "transistors", njfet: "transistors", pjfet: "transistors",
  igbt: "transistors", darlington: "transistors", ujt: "transistors", scr: "transistors", triac: "transistors",
  diac: "transistors", triode: "transistors", pentode: "transistors",

  switch: "switches", spdt: "switches", dpst: "switches", dpdt: "switches", mbb: "switches", analogspst: "switches",
  analogspdt: "switches", relay: "switches", oscspst: "switches", oscspdt: "switches", customswitch: "switches",

  opamp: "analog", opamprails: "analog", comparator: "analog", regulator: "analog", timer555: "analog", adc: "analog",
  dac: "analog", pll: "analog", samplehold: "analog", ringmod: "analog", optocoupler: "analog", monostable: "analog",

  notgate: "logic", andgate: "logic", orgate: "logic", nandgate: "logic", norgate: "logic", xorgate: "logic",
  xnorgate: "logic", schmitt: "logic", buffer: "logic", logicin: "logic", logicout: "logic", clock: "logic",

  srlatch: "memory", tflipflop: "memory", dflipflop: "memory", jkflipflop: "memory", counter: "memory",
  shiftregister: "memory", halfadder: "digital", fulladder: "digital", mux: "digital", demux: "digital",
  decoder: "digital", sequencer: "digital", bus: "digital", dip7400: "analog", dip4000: "analog",

  pressure: "sensors", temperature: "sensors", humidity: "sensors", soundSensor: "sensors", lightSensor: "sensors",
  magneticSensor: "sensors", gyroSensor: "sensors", rfSensor: "sensors", ldr: "sensors",

  ammeter: "meters", voltmeter: "meters", wattmeter: "meters", ohmmeter: "meters", frequencymeter: "meters",
  probe: "meters", recorder: "meters",

  motor: "outputs", motor3: "outputs", bulb: "outputs", buzzer: "outputs", speaker: "outputs", audioout: "outputs",

  label: "annotations", frame: "annotations",

  customsubcircuit: "subcircuits", jssubcircuit: "subcircuits",
};
