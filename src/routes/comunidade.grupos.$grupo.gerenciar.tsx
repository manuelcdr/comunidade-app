import { createFileRoute } from "@tanstack/react-router";
import { ManageGroupPage } from "@/features/groups/manage/ManageGroupPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/grupos/$grupo/gerenciar")({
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
  return <ManageGroupPage key={grupo} id={grupo} />;
}
