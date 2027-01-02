import { createFileRoute } from "@tanstack/react-router";
import { EntryPage } from "@/features/entry/team/EntryPage";
import { entryOf } from "@/features/entry/entry-paths";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/$entrada/")({
  head: () =>
    pageHead({
      title: "Entrada · Comunidade Vila Serena",
      description: "Pedidos de quem quer entrar na comunidade.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { entrada } = Route.useParams();
  return <EntryPage key={entrada} kind={entryOf(entrada)} />;
}
