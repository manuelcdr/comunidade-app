import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "Encontros · Comunidade Vila Serena",
      description:
        "Acompanhe a agenda da Comunidade Vila Serena: próximos encontros, informações e confirmação de presença.",
    }),
  // The agenda stays mounted in `features/shell/App.tsx`, to survive navigation.
  component: () => null,
});
