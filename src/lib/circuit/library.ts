import { useSyncExternalStore } from "react";
import type { AppSettings } from "@/components/circuit/SidePanel";
import { uid, type Part, type SensorLink, type Wire } from "./model";

export interface CircuitData {
  parts: Part[];
  wires: Wire[];
  links?: SensorLink[];
  st?: AppSettings;
  view?: { x: number; y: number; k: number };
}

export interface SavedCircuit {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  fromExample?: string;
  data: CircuitData;
}

const KEY = "circuitland.library.v1";
const LEGACY_KEYS = ["circuitland.v2", "circuitland.v1"];
const EVENT = "circuitland:library";
const EMPTY: SavedCircuit[] = [];

let cacheRaw: string | null = null;
let cacheList: SavedCircuit[] = EMPTY;

function migrateLegacy(): SavedCircuit[] {
  for (const key of LEGACY_KEYS) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      const data = JSON.parse(raw) as CircuitData;
      if (!Array.isArray(data.parts) || !data.parts.length) return [];
      const now = Date.now();
      return [{ id: uid(), name: "My first circuit", createdAt: now, updatedAt: now, data }];
    } catch { return []; }
  }
  return [];
}

function read(): SavedCircuit[] {
  if (typeof window === "undefined") return EMPTY;
  let raw = localStorage.getItem(KEY);
  if (raw === null) {
    const migrated = migrateLegacy();
    raw = JSON.stringify(migrated);
    try { localStorage.setItem(KEY, raw); } catch { /* storage full: fall through with in-memory list */ }
  }
  if (raw === cacheRaw) return cacheList;
  try {
    const parsed = JSON.parse(raw) as SavedCircuit[];
    cacheList = Array.isArray(parsed) ? parsed : EMPTY;
  } catch { cacheList = EMPTY; }
  cacheRaw = raw;
  return cacheList;
}

function write(list: SavedCircuit[]) {
  const raw = JSON.stringify(list);
  localStorage.setItem(KEY, raw);
  cacheRaw = raw; cacheList = list;
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) cb(); };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", onStorage); };
}

export function useCircuitLibrary(): SavedCircuit[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function listCircuits(): SavedCircuit[] { return read(); }

export function getCircuit(id: string): SavedCircuit | undefined {
  return read().find((c) => c.id === id);
}

export function createCircuit(name: string, data: CircuitData, fromExample?: string): SavedCircuit {
  const now = Date.now();
  const circuit: SavedCircuit = { id: uid(), name, createdAt: now, updatedAt: now, data, ...(fromExample ? { fromExample } : {}) };
  write([circuit, ...read()]);
  return circuit;
}

/** Throws when device storage is full so the editor can warn the user. */
export function saveCircuitData(id: string, data: CircuitData) {
  write(read().map((c) => c.id === id ? { ...c, data, updatedAt: Date.now() } : c));
}

export function renameCircuit(id: string, name: string) {
  const clean = name.trim().slice(0, 80) || "Untitled circuit";
  write(read().map((c) => c.id === id ? { ...c, name: clean, updatedAt: Date.now() } : c));
}

export function duplicateCircuit(id: string): SavedCircuit | undefined {
  const source = getCircuit(id);
  if (!source) return undefined;
  return createCircuit(`${source.name} (copy)`, JSON.parse(JSON.stringify(source.data)) as CircuitData);
}

export function deleteCircuit(id: string) {
  write(read().filter((c) => c.id !== id));
}

export function nextUntitledName(): string {
  const names = new Set(read().map((c) => c.name));
  if (!names.has("Untitled circuit")) return "Untitled circuit";
  let n = 2;
  while (names.has(`Untitled circuit ${n}`)) n++;
  return `Untitled circuit ${n}`;
}
