import type { CommunitySettings } from "@/domain/types";

export const exampleSettings: CommunitySettings = {
  name: "Comunidade Vila Serena",
  tagline: "Jardim das Acácias",
  theme: "terracota",
  term: "encontro",
  newcomerTerm: "recem-chegado",
  modules: {
    events: true,
    birthdays: true,
    links: true,
    guests: true,
    payments: true,
    newcomers: true,
    welcome: true,
    registration: true,
  },
  menu: ["events"],
  links: [
    {
      id: "pix",
      title: "Pix para contribuições",
      kind: "copy",
      value: "contribuicoes@vilaserena.example",
      symbol: { kind: "icon", name: "piggy-bank" },
    },
    {
      id: "apostila",
      title: "Apostila de cantos",
      kind: "link",
      value: "https://example.com/apostila",
      symbol: { kind: "icon", name: "music-notes" },
    },
    {
      id: "fotos",
      title: "Fotos dos encontros",
      kind: "link",
      value: "https://example.com/fotos",
      symbol: { kind: "icon", name: "heart" },
    },
  ],
};
