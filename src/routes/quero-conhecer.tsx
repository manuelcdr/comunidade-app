import { createFileRoute } from "@tanstack/react-router";
import { MovedEntry } from "@/features/entry/public/MovedEntry";
import { pageHead } from "@/lib/page-head";

/** Address sent to people before every way in had its own page in `/entrar`. */
export const Route = createFileRoute("/quero-conhecer")({
  head: () =>
    pageHead({
      title: "Participe · Comunidade Vila Serena",
      description: "Peça para participar da Comunidade Vila Serena.",
    }),
  component: () => <MovedEntry id="quero-conhecer" />,
});
