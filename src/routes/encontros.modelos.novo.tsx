import { createFileRoute } from "@tanstack/react-router";
import { TemplateFormPage } from "@/features/events/templates/TemplateFormPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/encontros/modelos/novo")({
  /** `encontro`: event the template is made from. */
  validateSearch: (search: Record<string, unknown>): { encontro?: string } =>
    typeof search["encontro"] === "string" ? { encontro: search["encontro"] } : {},
  head: () =>
    pageHead({
      title: "Novo modelo · Comunidade Vila Serena",
      description: "Configurações iniciais para começar um encontro.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { encontro } = Route.useSearch();
  return <TemplateFormPage key={encontro} fromEvent={encontro} />;
}
