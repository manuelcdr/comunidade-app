import { createFileRoute } from "@tanstack/react-router";
import { EntryPage } from "@/features/entry/team/EntryPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/acolhida")({
  head: () =>
    pageHead({
      title: "Acolhida · Comunidade Vila Serena",
      description: "Pedidos de quem quer conhecer a comunidade.",
      hidden: true,
    }),
  component: () => <EntryPage kind="welcome" />,
});
