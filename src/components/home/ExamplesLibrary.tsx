import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { CircuitThumbnail } from "@/components/circuit/CircuitThumbnail";
import { EXAMPLES, EXAMPLE_TOPICS, type CircuitExample, type ExampleTopic } from "@/lib/circuit/examples";
import { createCircuit } from "@/lib/circuit/library";
import { BoardBackdrop } from "./HomeScreen";

function ExampleCard({ example }: { example: CircuitExample }) {
  const navigate = useNavigate();
  const preview = useMemo(() => example.build(), [example]);
  const open = () => {
    const c = createCircuit(example.title, example.build(), example.slug);
    void navigate({ to: "/circuit/$id", params: { id: c.id } });
  };
  return (
    <li>
      <button type="button" onClick={open} className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-primary">
        <BoardBackdrop className="aspect-[16/10] w-full border-b border-border">
          <CircuitThumbnail parts={preview.parts} wires={preview.wires} className="absolute inset-0 size-full p-4" />
        </BoardBackdrop>
        <span className="flex flex-1 flex-col gap-1.5 p-4">
          <span className="font-mono text-[11px] uppercase tracking-widest text-primary">{example.topic} · {example.level}</span>
          <span className="text-base font-semibold">{example.title}</span>
          <span className="text-pretty text-sm leading-relaxed text-muted-foreground">{example.description}</span>
          <span className="mt-auto pt-2 text-sm font-medium text-primary">Open a copy</span>
        </span>
      </button>
    </li>
  );
}

export function ExamplesLibrary() {
  const [topic, setTopic] = useState<ExampleTopic | "All">("All");
  const shown = topic === "All" ? EXAMPLES : EXAMPLES.filter((e) => e.topic === topic);
  const filters: (ExampleTopic | "All")[] = ["All", ...EXAMPLE_TOPICS];

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        <header className="flex flex-col gap-3">
          <Link to="/" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="size-4" />Home</Link>
          <div>
            <h1 className="text-balance font-mono text-2xl font-bold sm:text-3xl">Examples <span className="text-primary">Library</span></h1>
            <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">Pick a circuit to open an editable copy. It&apos;s saved to your circuits so you can tinker freely.</p>
          </div>
        </header>

        <nav aria-label="Filter examples by topic" className="flex gap-2 overflow-x-auto pb-1">
          {filters.map((t) => {
            const count = t === "All" ? EXAMPLES.length : EXAMPLES.filter((e) => e.topic === t).length;
            const active = topic === t;
            return (
              <button key={t} type="button" aria-pressed={active} onClick={() => setTopic(t)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>
                {t}<span className={`font-mono text-xs ${active ? "" : "text-muted-foreground"}`}>{count}</span>
              </button>
            );
          })}
        </nav>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((e) => <ExampleCard key={e.slug} example={e} />)}
        </ul>
      </div>
    </main>
  );
}
