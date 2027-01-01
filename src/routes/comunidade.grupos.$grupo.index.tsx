import { createFileRoute } from "@tanstack/react-router";
import { GroupPage } from "@/features/groups/GroupPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/grupos/$grupo/")({
  head: () =>
    pageHead({
      title: "Grupo · Comunidade Vila Serena",
      description: "Um grupo da comunidade: o que é, com quem falar e como participar.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { grupo } = Route.useParams();
  return <GroupPage key={grupo} id={grupo} />;
}
