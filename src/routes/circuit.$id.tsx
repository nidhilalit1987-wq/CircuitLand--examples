import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/circuit/Workspace";

export const Route = createFileRoute("/circuit/$id")({
  head: () => ({ meta: [{ title: "Editor — CircuitLand" }] }),
  component: CircuitEditor,
});

function CircuitEditor() {
  const { id } = Route.useParams();
  return <Workspace key={id} circuitId={id} />;
}
