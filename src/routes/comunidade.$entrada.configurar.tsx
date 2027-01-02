import { createFileRoute } from "@tanstack/react-router";
import { EntrySetupPage } from "@/features/entry/setup/EntrySetupPage";
import { entryOf } from "@/features/entry/entry-paths";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/$entrada/configurar")({
  head: () =>
    pageHead({
      title: "Configurar a entrada · Comunidade Vila Serena",
      description: "Regras, perguntas e textos de quem quer entrar.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { entrada } = Route.useParams();
  return <EntrySetupPage key={entrada} kind={entryOf(entrada)} />;
}
