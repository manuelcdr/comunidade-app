import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/geral")({
  head: () =>
    pageHead({
      title: "Toda a comunidade · Comunidade Vila Serena",
      description: "Responsáveis, contatos e administração da comunidade.",
      hidden: true,
    }),
  component: () => null,
});
