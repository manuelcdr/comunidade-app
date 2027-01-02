import { createFileRoute } from "@tanstack/react-router";
import { PersonAccessPage } from "@/features/people/PersonAccessPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/pessoas/$pessoa/acessos")({
  head: () =>
    pageHead({
      title: "Grupos e acessos · Comunidade Vila Serena",
      description: "De quais grupos a pessoa participa e o que ela pode fazer.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { pessoa } = Route.useParams();
  return <PersonAccessPage key={pessoa} id={pessoa} />;
}
