import { createFileRoute } from "@tanstack/react-router";
import { ManageGroupPage } from "@/features/groups/manage/ManageGroupPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/grupos/$grupo/gerenciar")({
  /** `aba=participacao` opens how people enter and leave, where the links to it come from. */
  validateSearch: (search: Record<string, unknown>): { aba?: "participacao" } =>
    search["aba"] === "participacao" ? { aba: "participacao" } : {},
  head: () =>
    pageHead({
      title: "Gerenciar grupo · Comunidade Vila Serena",
      description: "Perfil, participação e acessos do grupo.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { grupo } = Route.useParams();
  const { aba } = Route.useSearch();
  return (
    <ManageGroupPage key={grupo} id={grupo} {...(aba && { start: "participation" as const })} />
  );
}
