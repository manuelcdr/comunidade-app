import { createFileRoute } from "@tanstack/react-router";
import { RightAddress } from "@/features/places/RightAddress";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/aniversariantes/")({
  head: () =>
    pageHead({
      title: "Aniversariantes · Comunidade Vila Serena",
      description: "Quem faz aniversário nesta semana.",
      hidden: true,
    }),
  component: RightAddress,
});
