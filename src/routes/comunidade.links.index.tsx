import { createFileRoute } from "@tanstack/react-router";
import { RightAddress } from "@/features/places/RightAddress";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/links/")({
  head: () =>
    pageHead({
      title: "Links úteis · Comunidade Vila Serena",
      description: "Endereços e chaves da comunidade.",
      hidden: true,
    }),
  component: RightAddress,
});
