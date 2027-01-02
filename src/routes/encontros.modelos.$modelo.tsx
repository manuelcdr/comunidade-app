import { createFileRoute } from "@tanstack/react-router";
import { TemplateFormPage } from "@/features/events/templates/TemplateFormPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/encontros/modelos/$modelo")({
  head: () =>
    pageHead({
      title: "Editar modelo · Comunidade Vila Serena",
      description: "Configurações iniciais para começar um encontro.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { modelo } = Route.useParams();
  return <TemplateFormPage key={modelo} id={modelo} />;
}
