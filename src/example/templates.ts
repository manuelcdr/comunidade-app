import { defaultControls } from "@/domain/events";
import { COMMUNITY, type EventTemplate, type Person } from "@/domain/types";
import { contact } from "@/example/people";

export const exampleTemplates = (people: Person[]): EventTemplate[] => [
  {
    id: "modelo-ensaio",
    title: "Ensaio do Coral",
    symbol: { kind: "icon", name: "music-notes" },
    color: "coral",
    location: "Salão da Comunidade",
    time: "19:30",
    contribution: { kind: "gratuito" },
    guidance: ["Traga sua pasta de partituras."],
    confirmationsOpen: true,
    organizers: [contact(people, "sergio", "Regente")],
    audience: ["coral"],
    controls: { ...defaultControls, attendance: true },
  },
  {
    id: "modelo-oficina",
    title: "Oficina de Pão Caseiro",
    cover: "bread",
    symbol: { kind: "icon", name: "fork-knife" },
    color: "convivencia",
    location: "Cozinha comunitária",
    time: "15:00",
    contribution: {
      kind: "valor",
      tiers: [
        { id: "adulto", label: "Adulto", amount: 15 },
        { id: "crianca", label: "Criança", amount: 8 },
      ],
    },
    guidance: ["Use roupas confortáveis.", "Traga um pote com tampa."],
    capacity: 12,
    confirmationsOpen: true,
    organizers: [],
    audience: [COMMUNITY],
    controls: { ...defaultControls, payment: true, guests: true },
  },
];
