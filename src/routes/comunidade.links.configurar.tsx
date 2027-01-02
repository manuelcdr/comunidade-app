import { createFileRoute } from "@tanstack/react-router";
import { LinksSettingsPage } from "@/features/community/LinksSettingsPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/links/configurar")({
  head: () =>
    pageHead({
      title: "Configurar links úteis · Comunidade Vila Serena",
      description: "Endereços e chaves da comunidade.",
      hidden: true,
    }),
  component: LinksSettingsPage,
});
