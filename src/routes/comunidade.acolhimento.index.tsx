import { createFileRoute } from "@tanstack/react-router";
import { EntryPage } from "@/features/entry/team/EntryPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/acolhimento/")({
  head: () =>
    pageHead({
      title: "Acolhimento · Comunidade Vila Serena",
      description: "Quem quer entrar na comunidade.",
      hidden: true,
    }),
  component: EntryPage,
});
