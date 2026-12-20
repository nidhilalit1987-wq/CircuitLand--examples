import {
  AUDIO_KINDS, BULB_RATED_V, DIODE_KINDS, KINDS, PIN_NAMES, RESISTIVE_KINDS, VOLTAGE_SOURCE_KINDS,
  pins, type Part,
} from "@/lib/circuit/model";

export const S = 24;

export function wavelengthColor(wl: number): string {
  const nm = wl * 1e9;
  if (nm > 750) return "oklch(0.55 0.2 25)";
  if (nm < 380) return "oklch(0.6 0.25 300)";
  const h = 300 - ((nm - 380) / (750 - 380)) * 275;
  return `oklch(0.75 0.2 ${h.toFixed(0)})`;
}

interface Props {
  part: Part;
  ieee: boolean;
  current: number;
  volt: number;
  angle: number;
  phase: number;
  showDots: boolean;
  live?: boolean;
}

function TwoTerminal({ part, ieee, current, volt, angle, phase, showDots }: Props) {
  const ax = part.a.x * S, ay = part.a.y * S;
  const dx = (part.b.x - part.a.x) * S, dy = (part.b.y - part.a.y) * S;
  const len = Math.hypot(dx, dy);
  const rot = (Math.atan2(dy, dx) * 180) / Math.PI;
  const c = len / 2;
  const hw = 22;
  const k = part.kind;
  const open = part.blown || part.tripped;
  let body: React.ReactNode = null;
  let leadGap = hw;
  if (k === "memristor") {
    body = <><rect x={c - hw} y={-8} width={hw * 2} height={16} className="part-stroke" /><rect x={c + hw - 8} y={-8} width={8} height={16} className="part-fill" /></>;
  } else if (RESISTIVE_KINDS.includes(k)) {
    body = ieee || k === "potentiometer" || k === "thermistor" || k === "ldr" ? (
      <polyline points={`${c - hw},0 ${c - 18},-8 ${c - 11},8 ${c - 4},-8 ${c + 3},8 ${c + 10},-8 ${c + 17},8 ${c + hw},0`} className="part-stroke" />
    ) : <rect x={c - hw} y={-8} width={hw * 2} height={16} className="part-stroke" />;
    if (k === "potentiometer") body = <>{body}<path d={`M ${c} -20 v 12 m -4 -4 l 4 4 l 4 -4`} className="part-stroke" /></>;
    if (k === "thermistor") body = <>{body}<text x={c - 5} y={-13} className="part-label" fontSize={9}>ϑ</text></>;
    if (k === "ldr") body = <>{body}<path d={`M ${c - 15} -18 l 8 8 m -6 -1 h 6 v -6 M ${c + 1} -18 l 8 8 m -6 -1 h 6 v -6`} className="part-stroke" strokeWidth={1.5} /></>;
  } else switch (k) {
    case "capacitor": case "pcap": case "varactor":
      leadGap = 4;
      body = (<>
        <line x1={c - 4} y1={-14} x2={c - 4} y2={14} className="part-stroke" />
        {k === "pcap" ? <path d={`M ${c + 8} -14 Q ${c + 2} 0 ${c + 8} 14`} className="part-stroke" /> : <line x1={c + 4} y1={-14} x2={c + 4} y2={14} className="part-stroke" />}
        {k === "pcap" && <text x={c - 14} y={-10} className="part-label" fontSize={12}>+</text>}
        {k === "varactor" && <polygon points={`${c + 5},-12 ${c + 5},-5 ${c + 12},-9`} className="part-fill" />}
      </>);
      break;
    case "inductor":
      body = ieee ? <path d={`M ${c - hw} 0 ${[0, 1, 2, 3].map(() => `a 5.5 6 0 0 1 11 0`).join(" ")}`} className="part-stroke" />
        : <rect x={c - hw} y={-7} width={hw * 2} height={14} className="part-fill" />;
      break;
    case "crystal":
      leadGap = 10;
      body = (<>
        <line x1={c - 10} y1={-12} x2={c - 10} y2={12} className="part-stroke" />
        <rect x={c - 5} y={-10} width={10} height={20} className="part-stroke" />
        <line x1={c + 10} y1={-12} x2={c + 10} y2={12} className="part-stroke" />
      </>);
      break;
    case "varistor":
      body = <><rect x={c - hw} y={-8} width={hw * 2} height={16} className="part-stroke" /><path d={`M ${c - hw - 4} 12 L ${c - 10} 12 L ${c + 14} -12`} className="part-stroke" /><text x={c + 8} y={-12} className="part-label" fontSize={8}>U</text></>;
      break;
    case "sparkgap":
      leadGap = 12;
      body = <><polygon points={`${c - 12},-6 ${c - 12},6 ${c - 3},0`} className="part-fill" /><polygon points={`${c + 12},-6 ${c + 12},6 ${c + 3},0`} className="part-fill" /></>;
      break;
    case "switch": case "oscspst":
      leadGap = 14;
      body = (<>
        {k === "oscspst" && <path d={`M ${c - 31} -12 q 4 -8 8 0 t 8 0`} className="part-stroke" strokeWidth={1.5} />}
        <circle cx={c - 14} cy={0} r={2.5} className="part-fill" /><circle cx={c + 14} cy={0} r={2.5} className="part-fill" />
        <line x1={c - 14} y1={0} x2={c + 14} y2={part.closed ? 0 : -14} className="part-stroke" style={{ transition: "all .15s" }} />
      </>);
      break;
    case "battery":
      leadGap = 6;
      body = (<>
        <line x1={c - 6} y1={-16} x2={c - 6} y2={16} className="part-stroke" /><line x1={c - 1} y1={-8} x2={c - 1} y2={8} className="part-stroke" strokeWidth={4} />
        <line x1={c + 4} y1={-16} x2={c + 4} y2={16} className="part-stroke" /><line x1={c + 9} y1={-8} x2={c + 9} y2={8} className="part-stroke" strokeWidth={4} />
        <text x={c - 16} y={-14} className="part-label" fontSize={12}>+</text>
      </>);
      break;
    default:
      if (DIODE_KINDS.includes(k)) {
        leadGap = 9;
        const emits = k === "led" || k === "laserdiode";
        const glow = emits && current > 1e-4 ? Math.min(1, current / 0.02) : 0;
        body = (<>
          {glow > 0 && <circle cx={c} cy={0} r={18} fill={wavelengthColor(part.props["wl"] ?? 9e-7)} opacity={glow * 0.6} style={{ filter: "blur(4px)" }} />}
          <polygon points={`${c - 9},-9 ${c - 9},9 ${c + 9},0`} className={emits ? "part-stroke" : "part-fill"} />
          {k === "zener" || k === "tvs" || k === "avalanche" ? <path d={`M ${c + 5} -10 h 4 v 20 h 4`} className="part-stroke" />
            : k === "schottky" ? <path d={`M ${c + 13} -6 v -4 h -4 v 20 h -4 v -4`} className="part-stroke" />
              : k === "tunnel" ? <path d={`M ${c + 5} -10 h 4 v 20 h -4`} className="part-stroke" />
                : <line x1={c + 9} y1={-10} x2={c + 9} y2={10} className="part-stroke" />}
          {k === "pindiode" && <text x={c - 8} y={-13} className="part-label" fontSize={8}>PIN</text>}
          {emits && <path d={`M ${c} -12 l 6 -8 m -4 0 h 4 v 4 M ${c + 6} -10 l 6 -8 m -4 0 h 4 v 4`} className="part-stroke" strokeWidth={1.5} />}
        </>);
      } else if (VOLTAGE_SOURCE_KINDS.includes(k) || k === "idc" || k === "ifunc" || k === "constantcurrent" || k === "chargepump" || k === "motor" || k === "bulb" || AUDIO_KINDS.includes(k)) {
        leadGap = 16;
        const glow = k === "bulb" ? Math.min(1, Math.abs(volt * current) / (part.props["p"] ?? 60)) : 0;
        const wave = k === "square" || k === "pulse" ? `M ${c - 10} 6 v -12 h 10 v 12 h 10 v -12`
          : k === "triangle" ? `M ${c - 11} 6 l 7 -12 l 8 12 l 7 -12`
            : k === "sawtooth" ? `M ${c - 11} 6 l 17 -12 v 12 l 10 -12`
              : `M ${c - 10} 0 q 5 -10 10 0 t 10 0`;
        const inner = k === "vdc" || k === "rail" ? <><text x={c - 11} y={4} className="part-label" fontSize={13}>+</text><text x={c + 4} y={4} className="part-label" fontSize={13}>−</text></>
          : k === "solar" ? <><circle cx={c} r={6} className="part-stroke" /><path d={`M ${c} -13 v -4 M ${c} 13 v 4 M ${c - 13} 0 h -4 M ${c + 13} 0 h 4`} className="part-stroke" /></>
            : k === "idc" || k === "ifunc" || k === "constantcurrent" || k === "chargepump" ? <path d={`M ${c + 9} 0 h -18 m 6 -5 l -6 5 l 6 5`} className="part-stroke" />
              : k === "motor" ? <g transform={`translate(${c} 0) rotate(${angle})`}><line x1={0} y1={0} x2={0} y2={-13} className="part-stroke" strokeWidth={3} /><circle r={2.5} className="part-fill" /></g>
                : k === "bulb" ? (ieee ? <path d={`M ${c - 10} 6 q 3 -14 6 0 q 3 -14 6 0 q 3 -14 6 0`} className="part-stroke" /> : <path d={`M ${c - 11} -11 L ${c + 11} 11 M ${c + 11} -11 L ${c - 11} 11`} className="part-stroke" />)
                  : AUDIO_KINDS.includes(k) ? <path d={`M ${c - 8} 6 a 8 8 0 0 1 16 0 z M ${c + 10} -7 q 8 7 0 14`} className="part-stroke" />
                    : k === "vfunc" ? <text x={c - 12} y={5} className="part-label" fontSize={11}>V(t)</text> : <path d={wave} className="part-stroke" />;
        body = <>{glow > 0.01 && <circle cx={c} cy={0} r={24} className="bulb-glow" opacity={glow} />}<circle cx={c} cy={0} r={16} className="part-stroke" />{inner}{k === "motor" && <text x={c - 4} y={28} className="part-label" fontSize={10}>M</text>}</>;
      } else if (["ammeter", "voltmeter", "wattmeter", "ohmmeter", "frequencymeter"].includes(k)) {
        leadGap = 16;
        const letter = k === "ammeter" ? "A" : k === "voltmeter" ? "V" : k === "wattmeter" ? "W" : k === "ohmmeter" ? "Ω" : "Hz";
        body = <><circle cx={c} r={16} className="part-stroke" /><text x={c} y={5} textAnchor="middle" className="part-label" fontSize={13}>{letter}</text></>;
      } else if (k === "fuse" || k === "breaker") {
        body = k === "breaker" ? <><circle cx={c - 14} cy={4} r={2.5} className="part-fill" /><circle cx={c + 14} cy={4} r={2.5} className="part-fill" /><path d={part.tripped ? `M ${c - 14} 4 L ${c + 10} -14` : `M ${c - 14} 4 Q ${c} -12 ${c + 14} 4`} className="part-stroke" /></>
          : <><rect x={c - hw} y={-7} width={hw * 2} height={14} className="part-stroke" />{!open && <line x1={c - hw} y1={0} x2={c + hw} y2={0} className="part-stroke" />}</>;
        leadGap = k === "breaker" ? 14 : hw;
      } else {
        body = <><rect x={c - hw} y={-10} width={hw * 2} height={20} rx={3} className="chip-body" /><text x={c} y={4} textAnchor="middle" className="part-label" fontSize={8}>{KINDS[k].short ?? KINDS[k].name.split(" ")[0]}</text></>;
      }
  }
  const dash = showDots && Math.abs(current) > 1e-6;
  return (
    <g transform={`translate(${ax} ${ay}) rotate(${rot})`}>
      <line x1={0} y1={0} x2={Math.max(0, c - leadGap)} y2={0} className="part-stroke" />
      <line x1={c + leadGap} y1={0} x2={len} y2={0} className="part-stroke" />
      {body}
      {dash && <line x1={0} y1={0} x2={len} y2={0} className="current-dots" strokeDashoffset={-phase} />}
    </g>
  );
}

const TRANSISTORS = ["npn", "pnp", "darlington", "igbt", "nmos", "pmos", "njfet", "pjfet"];
const GATES = ["andgate", "orgate", "nandgate", "norgate", "xorgate", "xnorgate", "buffer", "schmitt"];

/** Real schematic symbols for 3-pin transistors. Pin order: control (left top), D/C (left bottom), S/E (right). */
function Transistor({ part }: { part: Part }) {
  const x = part.a.x * S, y = part.a.y * S, k = part.kind;
  const bar = x - 0.4 * S, r = 0.5 * S;
  const ctrl = `M ${x - 2 * S} ${y - 0.5 * S} H ${x - 1.2 * S} V ${y}`;
  // bottom terminal routes back to its left pin, top terminal to the right pin
  const toLeft = `M ${x + r} ${y + 0.45 * S} V ${y + 1.3 * S} H ${x - 1.6 * S} V ${y + 0.5 * S} H ${x - 2 * S}`;
  const toRight = `M ${x + r} ${y - 0.45 * S} H ${x + 1.2 * S} V ${y} H ${x + 2 * S}`;
  const labels = (PIN_NAMES[k] ?? (k === "igbt" ? ["G", "C", "E"] : ["B", "C", "E"]));
  const pinText = <>{labels[0] && <text x={x - 1.9 * S} y={y - 0.5 * S - 3} className="part-label" fontSize={7}>{labels[0]}</text>}{labels[1] && <text x={x - 1.9 * S} y={y + 0.5 * S - 3} className="part-label" fontSize={7}>{labels[1]}</text>}{labels[2] && <text x={x + 1.6 * S} y={y - 3} className="part-label" fontSize={7}>{labels[2]}</text>}</>;
  if (k === "nmos" || k === "pmos" || k === "igbt") {
    const ch = bar + 5;
    const arrowIn = k === "nmos" || k === "igbt";
    return <g>
      <circle cx={x} cy={y} r={S * 1.15} className="part-stroke" opacity={0.35} />
      <path d={`${ctrl} H ${bar}`} className="part-stroke" />
      <line x1={bar} y1={y - 0.6 * S} x2={bar} y2={y + 0.6 * S} className="part-stroke" />
      {[-0.45, 0, 0.45].map((o) => <line key={o} x1={ch} y1={y + (o - 0.12) * S} x2={ch} y2={y + (o + 0.12) * S} className="part-stroke" strokeWidth={2.5} />)}
      <path d={`M ${ch} ${y - 0.45 * S} H ${x + r} M ${ch} ${y + 0.45 * S} H ${x + r} M ${ch} ${y} H ${x + r} V ${y - 0.45 * S}`} className="part-stroke" />
      <polygon points={arrowIn ? `${ch + 1},${y} ${ch + 8},${y - 4} ${ch + 8},${y + 4}` : `${x + r - 2},${y} ${x + r - 9},${y - 4} ${x + r - 9},${y + 4}`} className="part-fill" />
      <path d={toLeft} className="part-stroke" /><path d={toRight} className="part-stroke" />{pinText}
    </g>;
  }
  if (k === "njfet" || k === "pjfet") {
    return <g>
      <circle cx={x} cy={y} r={S * 1.15} className="part-stroke" opacity={0.35} />
      <path d={`${ctrl} H ${bar}`} className="part-stroke" />
      <line x1={bar} y1={y - 0.65 * S} x2={bar} y2={y + 0.65 * S} className="part-stroke" strokeWidth={3} />
      <polygon points={k === "njfet" ? `${bar - 1},${y} ${bar - 8},${y - 4} ${bar - 8},${y + 4}` : `${bar - 10},${y} ${bar - 3},${y - 4} ${bar - 3},${y + 4}`} className="part-fill" />
      <path d={`M ${bar} ${y - 0.45 * S} H ${x + r} M ${bar} ${y + 0.45 * S} H ${x + r}`} className="part-stroke" />
      <path d={toLeft} className="part-stroke" /><path d={toRight} className="part-stroke" />{pinText}
    </g>;
  }
  // Bipolar: collector diagonal goes down (to C), emitter diagonal goes up (to E) with the arrow
  const pnp = k === "pnp";
  const ex = x + r, ey = y - 0.45 * S, bx = bar, by = y - 0.18 * S;
  const ang = Math.atan2(ey - by, ex - bx);
  const tip = pnp ? { x: bx + Math.cos(ang) * 4, y: by + Math.sin(ang) * 4 } : { x: ex - Math.cos(ang) * 1, y: ey - Math.sin(ang) * 1 };
  const dir = pnp ? ang + Math.PI : ang;
  const a1 = { x: tip.x - Math.cos(dir - 0.45) * 8, y: tip.y - Math.sin(dir - 0.45) * 8 };
  const a2 = { x: tip.x - Math.cos(dir + 0.45) * 8, y: tip.y - Math.sin(dir + 0.45) * 8 };
  return <g>
    <circle cx={x} cy={y} r={S * 1.15} className="part-stroke" />
    <path d={`${ctrl} H ${bar}`} className="part-stroke" />
    <line x1={bar} y1={y - 0.55 * S} x2={bar} y2={y + 0.55 * S} className="part-stroke" strokeWidth={3} />
    <path d={`M ${bar} ${y + 0.18 * S} L ${x + r} ${y + 0.45 * S} M ${bx} ${by} L ${ex} ${ey}`} className="part-stroke" />
    <polygon points={`${tip.x},${tip.y} ${a1.x},${a1.y} ${a2.x},${a2.y}`} className="part-fill" />
    {k === "darlington" && <text x={x - 6} y={y + 0.95 * S} className="part-label" fontSize={7}>×2</text>}
    <path d={toLeft} className="part-stroke" /><path d={toRight} className="part-stroke" />{pinText}
  </g>;
}

/** Distinctive-shape logic gates. 3-pin: A, B on the left, Y on the right. 2-pin: A left, Y right. */
function Gate({ part }: { part: Part }) {
  const x = part.a.x * S, y = part.a.y * S, k = part.kind;
  const ps = pins(part);
  const h = 0.9 * S, l = x - 0.9 * S;
  const bubble = k === "nandgate" || k === "norgate" || k === "xnorgate";
  const orLike = k === "orgate" || k === "norgate" || k === "xorgate" || k === "xnorgate";
  const tri = k === "buffer" || k === "schmitt";
  const right = tri ? x + 0.9 * S : orLike ? x + 0.95 * S : x + 0.9 * S;
  const body = tri ? `M ${l} ${y - h} L ${right} ${y} L ${l} ${y + h} Z`
    : orLike ? `M ${l - 4} ${y - h} Q ${x + 0.3 * S} ${y - h} ${right} ${y} Q ${x + 0.3 * S} ${y + h} ${l - 4} ${y + h} Q ${l + 6} ${y} ${l - 4} ${y - h} Z`
      : `M ${l} ${y - h} H ${x} A ${h} ${h} 0 0 1 ${x} ${y + h} H ${l} Z`;
  const outStart = right + (bubble ? 8 : 0);
  const out = ps[ps.length - 1];
  if (!out) return null;
  return <g>
    {ps.slice(0, -1).map((p, i) => <line key={i} x1={p.x * S} y1={p.y * S} x2={orLike ? l + 3 : l} y2={p.y * S} className="part-stroke" />)}
    <line x1={outStart} y1={y} x2={out.x * S} y2={out.y * S} className="part-stroke" />
    <path d={body} className="chip-body" />
    {(k === "xorgate" || k === "xnorgate") && <path d={`M ${l - 10} ${y - h} Q ${l} ${y} ${l - 10} ${y + h}`} className="part-stroke" fill="none" />}
    {bubble && <circle cx={right + 4} cy={y} r={4} className="chip-body" />}
    {k === "schmitt" && <path d={`M ${x - 0.6 * S} ${y + 4} h 6 v -8 h 6 M ${x - 0.6 * S + 3} ${y + 4} h 6 v -8 h 4`} className="part-stroke" strokeWidth={1.2} fill="none" />}
  </g>;
}

function NotGate({ part }: { part: Part }) {
  const x = part.a.x * S, y = part.a.y * S;
  const [vcc, gnd, input, out] = pins(part);
  if (!vcc || !gnd || !input || !out) return null;
  return <g>
    <path d={`M ${x - 22} ${y - 22} L ${x + 22} ${y} L ${x - 22} ${y + 22} Z`} className="chip-body" />
    <circle cx={x + 26} cy={y} r={4} className="chip-body" />
    <path d={`M ${input.x * S} ${input.y * S} H ${x + 38} V ${y + 30} H ${x - 32} V ${y} H ${x - 22} M ${x + 30} ${y} H ${out.x * S} V ${out.y * S}`} className="part-stroke" />
    <path d={`M ${vcc.x * S} ${vcc.y * S} H ${x - 8} V ${y - 15} M ${gnd.x * S} ${gnd.y * S} H ${x - 35} V ${y + 32} H ${x - 8} V ${y + 15}`} className="part-stroke" />
    {pins(part).map((p, i) => <text key={i} x={p.x * S} y={p.y * S - 4} className="part-label" fontSize={7}>{PIN_NAMES.notgate?.[i]}</text>)}
  </g>;
}

function SwitchSymbol({ part }: { part: Part }) {
  const x = part.a.x * S, y = part.a.y * S;
  const ps = pins(part), k = part.kind;
  const poles = k === "dpst" || k === "dpdt" ? 2 : 1;
  const doubleThrow = ["spdt", "dpdt", "mbb", "analogspdt", "oscspdt"].includes(k);
  const contacts = k === "relay" || k === "customswitch" ? [[2, 3]] : k === "dpdt" ? [[0, 1, 2], [3, 4, 5]] : k === "dpst" ? [[0, 1], [2, 3]] : [[0, 1, 2]];
  return <g>
    {contacts.slice(0, poles).map((indices, row) => {
      const yy = y + (row - (poles - 1) / 2) * 38;
      const left = x - 17, right = x + 17;
      return <g key={row}>
        {indices.slice(0, doubleThrow ? 3 : 2).map((index, i) => {
          const pin = ps[index]; if (!pin) return null;
          const cx = i === 0 ? left : right, cy = yy + (doubleThrow && i > 0 ? (i === 1 ? -12 : 12) : 0);
          return <g key={index}><path d={`M ${pin.x * S} ${pin.y * S} H ${i === 0 ? x - 28 : x + 28} V ${cy} H ${cx}`} className="part-stroke" /><circle cx={cx} cy={cy} r={2.5} className="part-fill" /></g>;
        })}
        <line x1={left} y1={yy} x2={right - 2} y2={doubleThrow ? yy + (part.closed ? -12 : 12) : yy + (part.closed ? 0 : -16)} className="part-stroke" />
      </g>;
    })}
    {poles > 1 && <path d={`M ${x} ${y - 18} V ${y + 18}`} className="gang-line" />}
    {k === "relay" && <><rect x={x - 15} y={y - 42} width={30} height={14} className="part-stroke" />{ps.slice(0, 2).map((p, i) => <path key={i} d={`M ${p.x * S} ${p.y * S} H ${x - 24 + i * 48} V ${y - 35} H ${x - 15 + i * 30}`} className="part-stroke" />)}<path d={`M ${x} ${y - 28} V ${y - 4}`} className="gang-line" /></>}
    {(k === "analogspst" || k === "analogspdt") && ps.at(-1) && <path d={`M ${(ps.at(-1)?.x ?? 0) * S} ${(ps.at(-1)?.y ?? 0) * S} H ${x + 30} V ${y + 32} H ${x} V ${y + 12}`} className="gang-line" />}
  </g>;
}

function DisplaySymbol({ part }: { part: Part }) {
  const x = part.a.x * S, y = part.a.y * S;
  const k = part.kind, ps = pins(part);
  const h = Math.max(60, (ps.length / 2) * S);
  return <g>
    <rect x={x - 30} y={y - h / 2} width={60} height={h} className="chip-body" />
    {ps.map((p, i) => <line key={i} x1={p.x * S} y1={p.y * S} x2={p.x < part.a.x ? x - 30 : x + 30} y2={p.y * S} className="part-stroke" />)}
    {k === "ledmatrix" ? Array.from({ length: 64 }, (_, i) => <circle key={i} cx={x - 21 + (i % 8) * 6} cy={y - 21 + Math.floor(i / 8) * 6} r={1.8} className="part-fill" />)
      : k === "bargraph" ? Array.from({ length: 10 }, (_, i) => <rect key={i} x={x - 15} y={y - 45 + i * 9} width={30} height={6} className="part-fill" />)
      : <><path d={`M ${x - 11} ${y - 23} H ${x + 11} M ${x - 11} ${y} H ${x + 11} M ${x - 11} ${y + 23} H ${x + 11} M ${x - 14} ${y - 20} V ${y - 3} M ${x + 14} ${y - 20} V ${y - 3} M ${x - 14} ${y + 3} V ${y + 20} M ${x + 14} ${y + 3} V ${y + 20}`} className="part-stroke" strokeWidth={3} />{k === "fourteenseg" && <path d={`M ${x - 10} ${y - 20} L ${x + 10} ${y + 20} M ${x + 10} ${y - 20} L ${x - 10} ${y + 20} M ${x} ${y - 20} V ${y + 20}`} className="part-stroke" />}<circle cx={x + 21} cy={y + 23} r={2} className="part-fill" /></>}
  </g>;
}

/** Keep saved pin positions while routing supplies to the triangle's power terminals. */
function OpAmpSymbol({ part }: { part: Part }) {
  const x = part.a.x * S, y = part.a.y * S;
  const ps = pins(part);
  const powered = part.kind === "opamprails";
  const minus = ps[0], plus = ps[1], out = ps[powered ? 4 : 2];
  if (!minus || !plus || !out) return null;
  const left = x - S, tip = x + S;
  const inputLead = (p: { x: number; y: number }) => (
    <line x1={p.x * S} y1={p.y * S} x2={left} y2={p.y * S} className="part-stroke" />
  );
  const positiveRail = ps[2], negativeRail = ps[3];
  return <g>
    <polygon points={`${left},${y - 36} ${left},${y + 36} ${tip},${y}`} className="chip-body" />
    {inputLead(minus)}{inputLead(plus)}
    <text x={left + 5} y={minus.y * S + 5} className="part-label" fontSize={14}>−</text>
    <text x={left + 5} y={plus.y * S + 5} className="part-label" fontSize={14}>+</text>
    <path d={`M ${tip} ${y} H ${x + 28} V ${out.y * S} H ${out.x * S}`} className="part-stroke" />
    {powered && positiveRail && negativeRail && <>
      <path d={`M ${positiveRail.x * S} ${positiveRail.y * S} H ${x - 38} V ${y - 48} H ${x} V ${y - 18}`} className="part-stroke" />
      <path d={`M ${negativeRail.x * S} ${negativeRail.y * S} H ${x + 36} V ${y - 36} H ${x + 58} V ${y + 44} H ${x} V ${y + 18}`} className="part-stroke" />
      <text x={x + 4} y={y - 25} className="part-label" fontSize={8}>V+</text>
      <text x={x + 4} y={y + 32} className="part-label" fontSize={8}>V−</text>
    </>}
  </g>;
}

function Chip({ part }: { part: Part }) {
  if (part.kind === "notgate") return <NotGate part={part} />;
  if (KINDS[part.kind].category === "Switches") return <SwitchSymbol part={part} />;
  if (["sevenseg", "fourteenseg", "ledmatrix", "bargraph"].includes(part.kind)) return <DisplaySymbol part={part} />;
  if (TRANSISTORS.includes(part.kind)) return <Transistor part={part} />;
  if (GATES.includes(part.kind)) return <Gate part={part} />;
  const x = part.a.x * S, y = part.a.y * S;
  const ps = pins(part);
  const names = PIN_NAMES[part.kind] ?? [];
  if (part.kind === "opamp" || part.kind === "opamprails" || part.kind === "comparator") {
    return <OpAmpSymbol part={part} />;
  }
  const minY = Math.min(...ps.map((p) => p.y), part.a.y) * S;
  const maxY = Math.max(...ps.map((p) => p.y), part.a.y) * S;
  const top = minY - 10, height = Math.max(48, maxY - minY + 20);
  const label = part.text && ["dip7400", "dip4000", "customsubcircuit", "jssubcircuit"].includes(part.kind) ? part.text : part.kind === "ledmatrix" ? "8×8" : part.kind === "sevenseg" ? "8." : part.kind === "fourteenseg" ? "14S" : part.kind === "bargraph" ? "▂▄▆█" : part.kind === "rgbled" ? "RGB" : KINDS[part.kind].short ?? KINDS[part.kind].name.replace(" Gate", "").replace(" Display", "");
  return (
    <g>
      <rect x={x - 1.4 * S} y={top} width={2.8 * S} height={height} rx={3} className="chip-body" />
      {ps.map((p, i) => <g key={i}><line x1={p.x * S} y1={p.y * S} x2={p.x < part.a.x ? x - 1.4 * S : x + 1.4 * S} y2={p.y * S} className="part-stroke" />{names[i] && <text x={p.x < part.a.x ? x - 1.25 * S : x + 0.55 * S} y={p.y * S + 3} className="part-label" fontSize={7}>{names[i]}</text>}</g>)}
      <text x={x} y={y + 4} textAnchor="middle" className="part-label" fontSize={label.length > 8 ? 7 : 10}>{label.slice(0, 14)}</text>
      {KINDS[part.kind].category === "Switches" && <path d={`M ${x - 13} ${y + 14} L ${x + 13} ${y + (part.closed ? 14 : 2)}`} className="part-stroke" />}
    </g>
  );
}

function Special({ part, live }: Props) {
  const x = part.a.x * S, y = part.a.y * S;
  const k = part.kind;
  if (k === "ground" || k === "chassis") return <g><line x1={x} y1={y} x2={x} y2={y + 12} className="part-stroke" />{k === "ground" ? <><line x1={x - 12} y1={y + 12} x2={x + 12} y2={y + 12} className="part-stroke" /><line x1={x - 8} y1={y + 17} x2={x + 8} y2={y + 17} className="part-stroke" /><line x1={x - 4} y1={y + 22} x2={x + 4} y2={y + 22} className="part-stroke" /></> : <path d={`M ${x - 12} ${y + 12} h 24 l -6 8 h -12 z`} className="part-stroke" />}</g>;
  if (k === "probe" || k === "logicin" || k === "logicout" || k === "clock") return <g><circle cx={x} cy={y} r={12} className="chip-body" /><text x={x} y={y + 4} textAnchor="middle" className="part-label" fontSize={8}>{k === "probe" ? "CH" : k === "clock" ? "CLK" : k === "logicin" ? (part.closed ? "1" : "0") : "OUT"}</text>{k === "clock" && <path d={`M ${x - 18} ${y - 16} h 8 v -6 h 8 v 6 h 8`} className="part-stroke" strokeWidth={1.5} />}</g>;
  if (k === "label") return <text x={x} y={y} className="part-label" fontSize={16}>{part.text || "Label"}</text>;
  if (k === "frame") return <g><rect x={x - 48} y={y - 32} width={96} height={64} rx={4} className="part-stroke" strokeDasharray="5 4" /><text x={x} y={y + 4} textAnchor="middle" className="part-label" fontSize={10}>{part.text || "Annotation"}</text></g>;
  if (k === "recorder") return <g><rect x={x - 22} y={y - 18} width={44} height={36} rx={4} className="chip-body" /><path d={`M ${x - 14} ${y + 8} l 8 -10 l 7 5 l 12 -14`} className="part-stroke" /></g>;
  const names: Partial<Record<string, string>> = { pressure: "FORCE", temperature: "K", humidity: "%RH", soundSensor: "dB", lightSensor: "LUX", magneticSensor: "B", gyroSensor: "GYRO", rfSensor: "RF", oscillator: "~ OSC" };
  return <g><rect x={x - 25} y={y - 19} width={50} height={38} rx={8} className="chip-body" /><text x={x} y={y + 4} textAnchor="middle" className="part-label" fontSize={9}>{names[k] ?? KINDS[k].name}</text>{live && <circle cx={x + 19} cy={y - 13} r={4} fill="var(--primary)" />}{k === "pressure" && part.closed && <rect x={x - 25} y={y - 19} width={50} height={38} rx={8} fill="var(--primary)" opacity={0.25} />}</g>;
}

export function PartSymbol(props: Props) {
  const { part } = props;
  if (pins(part).length === 0 || ["ground", "chassis", "probe", "logicin", "logicout", "clock"].includes(part.kind)) return <Special {...props} />;
  if (KINDS[part.kind].chip) return <Chip part={part} />;
  return <TwoTerminal {...props} />;
}

export function partCenter(p: Part) {
  if (pins(p).length !== 2 || p.a.x === p.b.x && p.a.y === p.b.y) return { x: p.a.x * S, y: p.a.y * S };
  return { x: ((p.a.x + p.b.x) / 2) * S, y: ((p.a.y + p.b.y) / 2) * S };
}

export { BULB_RATED_V };
