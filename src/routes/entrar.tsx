import { createFileRoute } from "@tanstack/react-router";
import { EntryChoicePage } from "@/features/entry/public/EntryChoicePage";
import { entryStep } from "@/lib/entry-step";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/entrar")({
  validateSearch: entryStep,
  head: () =>
    pageHead({
      title: "Participe · Comunidade Vila Serena",
      description: "Quero conhecer ou já participo: comece por aqui.",
    }),
  component: EntryChoicePage,
});
