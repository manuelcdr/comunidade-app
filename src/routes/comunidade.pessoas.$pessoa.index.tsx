import { createFileRoute } from "@tanstack/react-router";
import { PersonFormPage } from "@/features/people/PersonFormPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/pessoas/$pessoa/")({
  head: () =>
    pageHead({
      title: "Cadastro · Comunidade Vila Serena",
      description: "Dados de uma pessoa da comunidade.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { pessoa } = Route.useParams();
  return <PersonFormPage key={pessoa} id={pessoa} />;
}
