import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

// PAGES_BASE builds the static preview of GitHub Pages (for example "/comunidade-app/").
const pagesBase = process.env["PAGES_BASE"];

export default defineConfig(({ command }) => ({
  base: pagesBase ?? "/",
  plugins: [
    tailwindcss(),
    // src/server.ts wraps the server rendering to show our own error page.
    tanstackStart({
      server: { entry: "server" },
      ...(pagesBase && {
        prerender: { enabled: true, crawlLinks: false },
        // Addresses that only exist in the browser, such as the one of a group, open from this file.
        // This path shows nothing until the real one is known: see App.tsx.
        spa: {
          enabled: true,
          maskPath: "/comunidade/grupos/_",
          prerender: { outputPath: "/404" },
        },
        // Every route without a parameter must be listed here to exist in the preview.
        pages: [
          { path: "/" },
          { path: "/encontros" },
          { path: "/aniversariantes" },
          { path: "/links" },
          { path: "/acolhimento" },
          { path: "/encontros/configurar" },
          { path: "/encontros/novo" },
          { path: "/encontros/modelos" },
          { path: "/encontros/modelos/novo" },
          { path: "/comunidade" },
          { path: "/comunidade/encontros" },
          { path: "/comunidade/links" },
          { path: "/comunidade/links/configurar" },
          { path: "/comunidade/geral" },
          { path: "/comunidade/pessoas" },
          { path: "/comunidade/pessoas/nova" },
          { path: "/comunidade/aniversariantes" },
          { path: "/comunidade/aniversariantes/todos" },
          { path: "/comunidade/acolhimento" },
          { path: "/comunidade/acolhimento/configurar" },
          { path: "/comunidade/acolhimento/configurar/quero-conhecer" },
          { path: "/comunidade/acolhimento/configurar/ja-participo" },
          { path: "/comunidade/acolhimento/configurar/nova" },
          { path: "/comunidade/acolhimento/conversas/nova" },
          { path: "/comunidade/administracao" },
          { path: "/comunidade/configurar" },
          { path: "/comunidade/novo-grupo" },
          { path: "/entrar" },
          { path: "/entrar/quero-conhecer" },
          { path: "/entrar/ja-participo" },
          { path: "/quero-conhecer" },
          { path: "/ja-participo" },
          { path: "/comparar" },
          { path: "/design-system" },
        ],
      }),
    }),
    // The regular build is a Cloudflare Worker.
    ...(command === "build" && !pagesBase ? [nitro({ preset: "cloudflare-module" })] : []),
    viteReact(),
  ],
  resolve: {
    tsconfigPaths: true,
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"],
  },
}));
