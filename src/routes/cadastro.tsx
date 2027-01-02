import { createFileRoute } from "@tanstack/react-router";
import { EntryPage } from "@/features/entry/team/EntryPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/cadastro")({
  head: () =>
    pageHead({
      title: "Cadastro · Comunidade Vila Serena",
      description: "Pedidos de quem já participa.",
      hidden: true,
    }),
  component: () => <EntryPage kind="registration" />,
});
