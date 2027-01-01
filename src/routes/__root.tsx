import type { ReactNode } from "react";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { App } from "@/features/shell/App";
import { ErrorPage } from "@/features/shell/ErrorPage";
import { NotFoundPage } from "@/features/shell/NotFoundPage";
import { pageHead } from "@/lib/page-head";
import appCss from "../styles.css?url";

const head = pageHead({
  title: "Comunidade Vila Serena",
  description: "Organize encontros e participe da vida da comunidade: agenda, grupos e perfil.",
});

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        // The keyboard shrinks the page, so what is fixed at the bottom stays above it.
        content: "width=device-width, initial-scale=1, interactive-widget=resizes-content",
      },
      ...head.meta,
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: `${import.meta.env.BASE_URL}favicon.ico`, type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&display=swap",
      },
    ],
  }),
  shellComponent: HtmlDocument,
  component: App,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
});

function HtmlDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
