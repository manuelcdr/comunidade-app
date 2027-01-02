import { createFileRoute } from "@tanstack/react-router";
import { EditEventPage } from "@/features/events/EditEventPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/encontros/$encontro/editar")({
  head: () =>
    pageHead({
      title: "Editar encontro · Comunidade Vila Serena",
      description: "Data, participação e orientações de um encontro.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { encontro } = Route.useParams();
  return <EditEventPage key={encontro} id={encontro} />;
}
