import { createFileRoute } from "@tanstack/react-router";
import { GroupPeoplePage } from "@/features/groups/people/GroupPeoplePage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/grupos/$grupo/pessoas")({
  head: () =>
    pageHead({
      title: "Pessoas do grupo · Comunidade Vila Serena",
      description: "Quem participa, administra e responde pelo grupo.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { grupo } = Route.useParams();
  return <GroupPeoplePage key={grupo} id={grupo} />;
}
