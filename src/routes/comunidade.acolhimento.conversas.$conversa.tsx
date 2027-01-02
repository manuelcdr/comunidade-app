import { createFileRoute } from "@tanstack/react-router";
import { TalkPage } from "@/features/entry/team/TalkPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/acolhimento/conversas/$conversa")({
  head: () =>
    pageHead({
      title: "Conversa · Comunidade Vila Serena",
      description: "Horário para receber quem está chegando.",
      hidden: true,
    }),
  component: Page,
});

/** "nova" creates one. */
function Page() {
  const { conversa } = Route.useParams();
  return <TalkPage key={conversa} id={conversa === "nova" ? undefined : conversa} />;
}
