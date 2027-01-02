import { createFileRoute } from "@tanstack/react-router";
import { TemplatesPage } from "@/features/events/templates/TemplatesPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/encontros/modelos/")({
  head: () =>
    pageHead({
      title: "Modelos · Comunidade Vila Serena",
      description: "Configurações iniciais para começar um encontro.",
      hidden: true,
    }),
  component: TemplatesPage,
});
