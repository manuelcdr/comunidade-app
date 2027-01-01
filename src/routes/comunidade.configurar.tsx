import { createFileRoute } from "@tanstack/react-router";
import { CommunitySettingsPage } from "@/features/community/settings/CommunitySettingsPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/configurar")({
  head: () =>
    pageHead({
      title: "Configurar a comunidade · Comunidade Vila Serena",
      description: "Nome, cores, recursos e contatos da comunidade.",
      hidden: true,
    }),
  component: CommunitySettingsPage,
});
