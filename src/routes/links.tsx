import { createFileRoute } from "@tanstack/react-router";
import { LinksPage } from "@/features/community/UsefulLinks";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/links")({
  head: () =>
    pageHead({
      title: "Links úteis · Comunidade Vila Serena",
      description: "Endereços e chaves da comunidade.",
      hidden: true,
    }),
  component: LinksPage,
});
