import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/features/places/HomePage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "Comunidade Vila Serena",
      description: "Organize encontros e participe da vida da comunidade: agenda, grupos e perfil.",
    }),
  component: HomePage,
});
