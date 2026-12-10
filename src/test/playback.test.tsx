import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { InternalView } from "@/components/circuit/InternalView";
import { EXAMPLES } from "@/lib/circuit/examples";
import * as solver from "@/lib/circuit/solver";

describe("circuit playback", () => {
  it("pauses time steps and resumes from retained state", async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const callbacks = new Map<number, FrameRequestCallback>();
    let id = 0;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callbacks.set(++id, callback); return id; });
    vi.stubGlobal("cancelAnimationFrame", (key: number) => callbacks.delete(key));
    const commit = vi.spyOn(solver, "commit");
    const chip = EXAMPLES.find((example) => example.slug === "low-pass-module")?.build().parts.find((part) => part.kind === "customsubcircuit");
    if (!chip) throw new Error("Missing packaged filter");
    const container = document.createElement("div");
    const root = createRoot(container);
    const render = async (playing: boolean) => {
      await act(async () => root.render(<InternalView root={chip} playing={playing} onTogglePlaying={() => {}} onClose={() => {}} />));
    };
    const frame = async () => {
      const next = callbacks.entries().next().value;
      if (!next) throw new Error("No simulation frame scheduled");
      callbacks.delete(next[0]);
      await act(async () => next[1](performance.now() + 16));
    };
    try {
      await render(true);
      await frame();
      expect(commit.mock.calls.length).toBeGreaterThan(0);
      const lastTime = commit.mock.results.at(-1)?.value.t as number | undefined;
      expect(lastTime).toBeGreaterThan(0);
      const count = commit.mock.calls.length;
      await render(false);
      expect(callbacks.size).toBe(0);
      expect(commit.mock.calls.length).toBe(count);
      await render(true);
      await frame();
      expect(commit.mock.calls[count]?.[3].t).toBe(lastTime);
      expect(commit.mock.results.at(-1)?.value.t).toBeGreaterThan(lastTime ?? 0);
    } finally {
      await act(async () => root.unmount());
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
  });
});