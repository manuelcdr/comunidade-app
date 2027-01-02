import { createFileRoute } from "@tanstack/react-router";
import { NewGroupPage } from "@/features/groups/NewGroupPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/novo-grupo")({
  /**
   * `equipe`: group for which a separate team, with accesses, is being created.
   * `chegada`: way in whose people will enter the new group.
   */
  validateSearch: (search: Record<string, unknown>): { equipe?: string; chegada?: string } => ({
    ...(typeof search["equipe"] === "string" && { equipe: search["equipe"] }),
    ...(typeof search["chegada"] === "string" && { chegada: search["chegada"] }),
  }),
  head: () =>
    pageHead({
      title: "Criar grupo · Comunidade Vila Serena",
      description: "Um novo grupo da comunidade.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { equipe, chegada } = Route.useSearch();
  return <NewGroupPage key={equipe ?? chegada} teamOf={equipe} arrivalOf={chegada} />;
}
