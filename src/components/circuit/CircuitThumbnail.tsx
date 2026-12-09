import { useMemo } from "react";
import { pins, type Part, type PinRef, type Wire } from "@/lib/circuit/model";
import { PartSymbol, S } from "./PartSymbol";

function pinPos(parts: Part[], r: PinRef) {
  const p = parts.find((q) => q.id === r.part);
  return p ? pins(p)[r.pin] ?? null : null;
}

export function CircuitThumbnail({ parts, wires, className = "" }: { parts: Part[]; wires: Wire[]; className?: string }) {
  const box = useMemo(() => {
    if (!parts.length) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of parts) {
      const pts = [...pins(p), p.a, ...(pins(p).length === 2 ? [p.b] : [])];
      const chip = pins(p).length !== 2;
      for (const pt of pts) {
        const pad = chip ? 2 : 0;
        minX = Math.min(minX, pt.x - pad); minY = Math.min(minY, pt.y - pad);
        maxX = Math.max(maxX, pt.x + pad); maxY = Math.max(maxY, pt.y + pad);
      }
    }
    const pad = 1.5;
    return { x: (minX - pad) * S, y: (minY - pad) * S, w: (maxX - minX + pad * 2) * S, h: (maxY - minY + pad * 2) * S };
  }, [parts]);

  if (!box) {
    return <div className={`grid place-items-center text-xs text-muted-foreground ${className}`}>Empty board</div>;
  }

  return (
    <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true">
      {wires.map((w) => {
        const a = pinPos(parts, w.from), b = pinPos(parts, w.to);
        if (!a || !b) return null;
        return <polyline key={w.id} points={`${a.x * S},${a.y * S} ${b.x * S},${a.y * S} ${b.x * S},${b.y * S}`} className="wire-line" />;
      })}
      {parts.map((p) => <PartSymbol key={p.id} part={p} ieee={false} current={0} volt={0} angle={0} phase={0} showDots={false} />)}
    </svg>
  );
}
