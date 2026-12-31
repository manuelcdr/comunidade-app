import { createFileRoute } from "@tanstack/react-router";
import { EntryPage } from "@/features/entry/public/EntryPage";
import { entryStep } from "@/lib/entry-step";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/ja-participo")({
  validateSearch: entryStep,
  head: () =>
    pageHead({
      title: "Já participo · Comunidade Vila Serena",
      description: "Para quem já participa da Comunidade Vila Serena e quer entrar no app.",
    }),
  component: () => <EntryPage kind="registration" />,
});
