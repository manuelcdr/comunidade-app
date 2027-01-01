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
        // The path is the one of a group so that it begins as an inner page, without the menu.
        spa: {
          enabled: true,
          maskPath: "/comunidade/grupos/_",
          prerender: { outputPath: "/404" },
        },
        // Every route without a parameter must be listed here to exist in the preview.
        pages: [
          { path: "/" },
          { path: "/comunidade" },
          { path: "/comunidade/geral" },
          { path: "/comunidade/pessoas" },
          { path: "/comunidade/administracao" },
          { path: "/comunidade/configurar" },
          { path: "/comunidade/novo-grupo" },
          { path: "/entrar" },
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
