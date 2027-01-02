import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/grupos/$grupo/")({
  head: () =>
    pageHead({
      title: "Grupo · Comunidade Vila Serena",
      description: "Um grupo da comunidade: o que é, com quem falar e como participar.",
      hidden: true,
    }),
  component: () => null,
});
