import { createFileRoute } from "@tanstack/react-router";
import { EventSettingsPage } from "@/features/events/EventSettingsPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/encontros/configurar")({
  head: () =>
    pageHead({
      title: "Configurar encontros · Comunidade Vila Serena",
      description: "Nome da agenda, recursos e como os novos encontros começam.",
      hidden: true,
    }),
  component: EventSettingsPage,
});
