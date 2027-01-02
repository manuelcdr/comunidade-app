import { createFileRoute } from "@tanstack/react-router";
import { EntryChoicePage } from "@/features/entry/public/EntryChoicePage";
import { entryStep } from "@/lib/entry-step";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/entrar/")({
  validateSearch: entryStep,
  head: () =>
    pageHead({
      title: "Participe · Comunidade Vila Serena",
      description: "Peça para participar da Comunidade Vila Serena.",
    }),
  component: EntryChoicePage,
});
