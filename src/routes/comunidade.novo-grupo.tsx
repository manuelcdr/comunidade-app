import { createFileRoute } from "@tanstack/react-router";
import { NewGroupPage } from "@/features/groups/NewGroupPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/novo-grupo")({
  /** `equipe`: group for which a separate team, with accesses, is being created. */
  validateSearch: (search: Record<string, unknown>): { equipe?: string } =>
    typeof search["equipe"] === "string" ? { equipe: search["equipe"] } : {},
  head: () =>
    pageHead({
      title: "Criar grupo · Comunidade Vila Serena",
      description: "Um novo grupo da comunidade.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { equipe } = Route.useSearch();
  return <NewGroupPage key={equipe} teamOf={equipe} />;
}
