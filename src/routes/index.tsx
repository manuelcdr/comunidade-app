import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Encontros · Comunidade Vila Serena" },
      {
        name: "description",
        content:
          "Acompanhe a agenda da Comunidade Vila Serena: próximos encontros, informações e confirmação de presença.",
      },
      { property: "og:title", content: "Encontros · Comunidade Vila Serena" },
      {
        property: "og:description",
        content: "A agenda de encontros da comunidade: datas, locais e confirmação de presença.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => null,
});

