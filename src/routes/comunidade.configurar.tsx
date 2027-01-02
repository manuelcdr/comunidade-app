import { createFileRoute } from "@tanstack/react-router";
import { CommunitySettingsPage } from "@/features/community/settings/CommunitySettingsPage";
import { pageHead } from "@/lib/page-head";
import { settingsTab } from "@/lib/settings-tab";

export const Route = createFileRoute("/comunidade/configurar")({
  validateSearch: settingsTab,
  head: () =>
    pageHead({
      title: "Configurar a comunidade · Comunidade Vila Serena",
      description: "Nome, cores, recursos e contatos da comunidade.",
      hidden: true,
    }),
  component: CommunitySettingsPage,
});
