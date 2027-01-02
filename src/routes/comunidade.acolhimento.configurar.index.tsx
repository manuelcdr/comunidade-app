import { createFileRoute } from "@tanstack/react-router";
import { EntrySetupPage } from "@/features/entry/setup/EntrySetupPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/acolhimento/configurar/")({
  head: () =>
    pageHead({
      title: "Configurar o acolhimento · Comunidade Vila Serena",
      description: "Formas de entrar e como tratar quem está chegando.",
      hidden: true,
    }),
  component: EntrySetupPage,
});
