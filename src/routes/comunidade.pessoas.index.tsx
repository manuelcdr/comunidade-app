import { createFileRoute } from "@tanstack/react-router";
import { PeoplePage } from "@/features/people/PeoplePage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/pessoas/")({
  head: () =>
    pageHead({
      title: "Pessoas · Comunidade Vila Serena",
      description: "Pessoas cadastradas na comunidade.",
      hidden: true,
    }),
  component: PeoplePage,
});
