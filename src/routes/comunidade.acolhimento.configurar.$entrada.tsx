import { createFileRoute } from "@tanstack/react-router";
import { WaySetupPage } from "@/features/entry/setup/WaySetupPage";
import { wayOf } from "@/features/entry/ways";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/acolhimento/configurar/$entrada")({
  head: () =>
    pageHead({
      title: "Configurar a entrada · Comunidade Vila Serena",
      description: "Regras, perguntas e textos de quem quer entrar.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { entrada } = Route.useParams();
  return <WaySetupPage key={entrada} kind={wayOf(entrada)} />;
}
