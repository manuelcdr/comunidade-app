import { createFileRoute } from "@tanstack/react-router";
import { PersonFormPage } from "@/features/people/PersonFormPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/pessoas/nova")({
  head: () =>
    pageHead({
      title: "Cadastrar pessoa · Comunidade Vila Serena",
      description: "Cadastro de alguém na comunidade.",
      hidden: true,
    }),
  component: PersonFormPage,
});
