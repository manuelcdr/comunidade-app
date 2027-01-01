import { createFileRoute } from "@tanstack/react-router";
import { GeneralAdminPage } from "@/features/community/GeneralAdminPage";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/comunidade/administracao")({
  head: () =>
    pageHead({
      title: "Administração geral · Comunidade Vila Serena",
      description: "Quem tem todos os acessos da comunidade.",
      hidden: true,
    }),
  component: GeneralAdminPage,
});
