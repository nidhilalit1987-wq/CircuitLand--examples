import { createFileRoute } from "@tanstack/react-router";
import { ExamplesLibrary } from "@/components/home/ExamplesLibrary";

export const Route = createFileRoute("/examples")({
  head: () => ({
    meta: [
      { title: "Examples library — CircuitLand" },
      { name: "description", content: "Ready-to-run example circuits: LEDs, dividers, rectifiers, fuses and logic gates." },
    ],
  }),
  component: ExamplesLibrary,
});
