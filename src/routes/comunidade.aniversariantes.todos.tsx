import { createFileRoute } from "@tanstack/react-router";
import { BirthdaysPage } from "@/features/people/BirthdaysPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/aniversariantes/todos")({
  head: () =>
    pageHead({
      title: "Aniversariantes · Comunidade Vila Serena",
      description: "Os aniversários do ano todo.",
      hidden: true,
    }),
  component: BirthdaysPage,
});
