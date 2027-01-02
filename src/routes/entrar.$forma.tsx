import { createFileRoute } from "@tanstack/react-router";
import { EntryPage } from "@/features/entry/public/EntryPage";
import { entryStep } from "@/lib/entry-step";
import { pageHead } from "@/lib/page-head";

/** Public page of each way in. The last part is the id of the way, which never changes. */
export const Route = createFileRoute("/entrar/$forma")({
  validateSearch: entryStep,
  head: () =>
    pageHead({
      title: "Participe · Comunidade Vila Serena",
      description: "Peça para participar da Comunidade Vila Serena.",
    }),
  component: Page,
});

function Page() {
  const { forma } = Route.useParams();
  return <EntryPage key={forma} id={forma} />;
}
