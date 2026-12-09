import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/circuit/Workspace";

export const Route = createFileRoute("/circuit/$id")({
  head: () => ({ meta: [
    { title: "Circuit editor — CircuitLand" },
    { name: "description", content: "Design and simulate your circuits offline with CircuitLand." },
    { property: "og:title", content: "Circuit editor — CircuitLand" },
    { property: "og:description", content: "Design and simulate your circuits offline with CircuitLand." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CircuitEditor,
});

function CircuitEditor() {
  const { id } = Route.useParams();
  return <Workspace key={id} circuitId={id} />;
}
