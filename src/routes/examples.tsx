import { createFileRoute } from "@tanstack/react-router";
import { ExamplesLibrary } from "@/components/home/ExamplesLibrary";

export const Route = createFileRoute("/examples")({
  head: () => ({ meta: [
    { title: "Examples library — CircuitLand" },
    { name: "description", content: "Explore 555 timers, filters, memory circuits and Advanced subcircuit examples." },
    { property: "og:title", content: "Examples library — CircuitLand" },
    { property: "og:description", content: "Explore 555 timers, filters, memory circuits and Advanced subcircuit examples." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ExamplesLibrary,
});
