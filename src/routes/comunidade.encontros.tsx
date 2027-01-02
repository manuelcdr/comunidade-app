import { createFileRoute } from "@tanstack/react-router";
import { PlaceGate } from "@/features/places/PlaceGate";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/encontros")({
  head: () =>
    pageHead({
      title: "Encontros · Comunidade Vila Serena",
      description: "Os próximos encontros.",
      hidden: true,
    }),
  component: () => <PlaceGate place="events" />,
});
