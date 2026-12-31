import { createFileRoute } from "@tanstack/react-router";
import { EntryPage } from "@/features/entry/public/EntryPage";
import { entryStep } from "@/lib/entry-step";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/quero-conhecer")({
  validateSearch: entryStep,
  head: () =>
    pageHead({
      title: "Quero conhecer · Comunidade Vila Serena",
      description: "Veja as próximas datas e marque uma conversa com a Comunidade Vila Serena.",
    }),
  component: () => <EntryPage kind="welcome" />,
});
