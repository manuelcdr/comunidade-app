import { createFileRoute } from "@tanstack/react-router";
import { RequestPage } from "@/features/entry/team/RequestPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/acolhimento/pedidos/$pedido")({
  head: () =>
    pageHead({
      title: "Pedido · Comunidade Vila Serena",
      description: "Situação e respostas de quem pediu para entrar.",
      hidden: true,
    }),
  component: Page,
});

function Page() {
  const { pedido } = Route.useParams();
  return <RequestPage key={pedido} id={pedido} />;
}
