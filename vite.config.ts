import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// PAGES_BASE gera a prévia estática do GitHub Pages (ex.: "/comunidade-app/").
const pagesBase = process.env["PAGES_BASE"];

export default defineConfig(({ command }) => ({
  base: pagesBase ?? "/",
  plugins: [
    tsconfigPaths(),
    tailwindcss(),
    // src/server.ts envolve o SSR para mostrar uma página de erro própria.
    tanstackStart({
      server: { entry: "server" },
      ...(pagesBase && {
        prerender: { enabled: true, crawlLinks: false },
        pages: [
          { path: "/" },
          { path: "/comunidade" },
          { path: "/comparar" },
          { path: "/design-system" },
        ],
      }),
    }),
    // Gera o Worker da Cloudflare no build.
    ...(command === "build" && !pagesBase ? [nitro({ preset: "cloudflare-module" })] : []),
    viteReact(),
  ],
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"],
  },
}));
