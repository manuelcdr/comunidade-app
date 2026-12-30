import { createFileRoute } from "@tanstack/react-router";
import { DesignSystemPage } from "@/features/design-system/DesignSystemPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/design-system")({
  head: () =>
    pageHead({
      title: "Design System · Comunidade Vila Serena",
      description:
        "Catálogo visual de cores, tipografia, espaçamentos e componentes do app de encontros.",
      hidden: true,
    }),
  component: DesignSystemPage,
});
