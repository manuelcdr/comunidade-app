import { createFileRoute } from "@tanstack/react-router";
import { PresencePage } from "@/features/events/presence/PresencePage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/encontros/$encontro/presenca")({
  head: () =>
    pageHead({
      title: "Gerenciar presença · Comunidade Vila Serena",
      description: "Quem confirmou, quem veio e quem pagou.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { encontro } = Route.useParams();
  return <PresencePage key={encontro} id={encontro} />;
}
