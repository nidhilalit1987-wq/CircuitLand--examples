import { createFileRoute } from "@tanstack/react-router";
import { HomeScreen } from "@/components/home/HomeScreen";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CircuitLand — Offline circuit simulator" },
      { name: "description", content: "Build and simulate circuits on your phone. Free, offline, no account." },
      { property: "og:title", content: "CircuitLand — Offline circuit simulator" },
      { property: "og:description", content: "Build and simulate circuits on your phone. Free, offline, no account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeScreen,
});
