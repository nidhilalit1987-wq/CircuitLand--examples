import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { BookOpen, Copy, MoreVertical, Pencil, Plus, Trash2, Upload } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CircuitThumbnail } from "@/components/circuit/CircuitThumbnail";
import {
  createCircuit, deleteCircuit, duplicateCircuit, nextUntitledName, renameCircuit, useCircuitLibrary,
  type SavedCircuit, type CircuitData,
} from "@/lib/circuit/library";
import { decodeCircuit } from "@/lib/circuit/share";
import { EXAMPLES } from "@/lib/circuit/examples";

export function BoardBackdrop({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-background ${className}`}
      style={{ backgroundImage: "radial-gradient(var(--grid) 1px, transparent 1px)", backgroundSize: "14px 14px" }}>
      {children}
    </div>
  );
}

function CircuitCard({ circuit, onDelete }: { circuit: SavedCircuit; onDelete: (c: SavedCircuit) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(circuit.name);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (editing) inputRef.current?.select(); }, [editing]);

  const commit = () => { renameCircuit(circuit.id, draft); setEditing(false); };
  const example = circuit.fromExample ? EXAMPLES.find((e) => e.slug === circuit.fromExample) : undefined;

  return (
    <li className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary">
      <Link to="/circuit/$id" params={{ id: circuit.id }} aria-label={`Open ${circuit.name}`} className="block">
        <BoardBackdrop className="aspect-[4/3] border-b border-border">
          <CircuitThumbnail parts={circuit.data.parts} wires={circuit.data.wires} className="absolute inset-0 size-full p-3" />
        </BoardBackdrop>
      </Link>
      <div className="flex items-start gap-1 p-3">
        <div className="min-w-0 flex-1">
          {editing ? (
            <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} aria-label="Circuit name"
              onKeyDown={(e) => {
                if (e.key === "Escape") { setDraft(circuit.name); setEditing(false); }
                if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) commit();
              }}
              className="w-full rounded border border-primary bg-background px-1.5 py-0.5 text-sm font-semibold outline-none" />
          ) : (
            <h3 className="truncate text-sm font-semibold">{circuit.name}</h3>
          )}
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {circuit.data.parts.length} {circuit.data.parts.length === 1 ? "part" : "parts"} · {formatDistanceToNow(circuit.updatedAt, { addSuffix: true })}
          </p>
          {example && <p className="mt-1 truncate text-[11px] text-primary">From example: {example.title}</p>}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label={`More actions for ${circuit.name}`} className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
            <MoreVertical className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onCloseAutoFocus={(e) => { if (editing) e.preventDefault(); }}>
            <DropdownMenuItem onSelect={() => { setDraft(circuit.name); setEditing(true); }}><Pencil className="size-4" />Rename</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => { duplicateCircuit(circuit.id); }}><Copy className="size-4" />Duplicate</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => onDelete(circuit)}><Trash2 className="size-4" />Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}

export function HomeScreen() {
  const navigate = useNavigate();
  const circuits = useCircuitLibrary();
  const sorted = [...circuits].sort((a, b) => b.updatedAt - a.updatedAt);
  const [pendingDelete, setPendingDelete] = useState<SavedCircuit | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const openNew = (name: string, data: CircuitData) => {
    const c = createCircuit(name, data);
    void navigate({ to: "/circuit/$id", params: { id: c.id } });
  };

  // Shared links (?c=...) used to open straight into the editor; import them as a new saved circuit.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("c");
    if (!code) return;
    decodeCircuit(code)
      .then((d) => openNew("Shared circuit", { parts: d.parts, wires: d.wires, links: d.links, st: d.settings }))
      .catch(() => setNotice("That circuit link could not be opened."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const importFile = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      if (data.format !== "cirl" || !Array.isArray(data.parts)) throw new Error("invalid");
      openNew(file.name.replace(/\.cirl$/i, "") || "Imported circuit", { parts: data.parts, wires: data.wires ?? [], links: data.links, st: data.settings });
    } catch { setNotice("That file is not a valid CircuitLand .cirl circuit."); }
  };

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <header className="flex flex-col gap-1">
          <h1 className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">Circuit<span className="text-primary">Land</span></h1>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">Build, simulate and save circuits right on your device. No account, works offline.</p>
        </header>

        <section aria-label="Get started" className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => openNew(nextUntitledName(), { parts: [], wires: [] })}
            className="flex items-center gap-4 rounded-xl border border-primary bg-primary p-5 text-left text-primary-foreground transition-opacity hover:opacity-90">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-primary-foreground/30"><Plus className="size-6" /></span>
            <span className="flex flex-col">
              <span className="text-lg font-semibold">New circuit</span>
              <span className="text-sm opacity-80">Start from a blank breadboard</span>
            </span>
          </button>
          <Link to="/examples" className="flex items-center gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-border text-primary"><BookOpen className="size-6" /></span>
            <span className="flex flex-col">
              <span className="text-lg font-semibold">Examples library</span>
              <span className="text-sm text-muted-foreground">{EXAMPLES.length} ready-to-run circuits to explore</span>
            </span>
          </Link>
        </section>

        <section aria-labelledby="saved-heading" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="saved-heading" className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Your circuits {mounted && sorted.length > 0 && <span className="font-mono text-primary">{sorted.length}</span>}
            </h2>
            <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs hover:border-primary">
              <Upload className="size-3.5" />Import .cirl
            </button>
            <input ref={fileRef} type="file" accept=".cirl,application/json" className="sr-only" tabIndex={-1} aria-hidden="true"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ""; }} />
          </div>

          {notice && <p role="status" className="rounded-lg border border-border bg-card px-3 py-2 text-sm">{notice}</p>}

          {!mounted ? null : sorted.length ? (
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {sorted.map((c) => <CircuitCard key={c.id} circuit={c} onDelete={setPendingDelete} />)}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-6 py-12 text-center">
              <p className="text-sm font-medium">No saved circuits yet</p>
              <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">Create a new circuit or open an example. Everything you build is saved automatically on this device.</p>
            </div>
          )}
        </section>
      </div>

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => { if (!o) setPendingDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{pendingDelete?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>This removes the circuit from this device. Export it as a .cirl file first if you want to keep a copy.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (pendingDelete) deleteCircuit(pendingDelete.id); setPendingDelete(null); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
