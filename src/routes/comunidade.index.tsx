import { createFileRoute } from "@tanstack/react-router";
import { CommunityPage } from "@/features/community/CommunityPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/")({
  head: () =>
    pageHead({
      title: "Comunidade · Vila Serena",
      description: "Conheça os grupos, os aniversariantes e os links da Comunidade Vila Serena.",
    }),
  component: CommunityPage,
});
