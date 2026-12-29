import type { ColorKey } from "@/lib/group-rules";
import type { SymbolValue } from "@/lib/symbols";

export type GroupId = "jovens" | "coral" | "acolhimento" | "oracao" | "convivencia" | "comunidade";

export type EventStatus = "open" | "confirmed" | "full" | "closed" | "canceled";

export interface CommunityGroup {
  id: GroupId;
  name: string;
  description: string;
  participates?: boolean;
}

export interface EventContact {
  personId?: string;
  name: string;
  role: string;
  phone: string;
  photo?: "lucia";
}

export interface ConfirmedPerson {
  name: string;
  initials: string;
  phone: string;
  photo?: "lucia";
  newcomer?: boolean;
}

export interface CommunityEvent {
  id: string;
  title: string;
  date: Date;
  location: string;
  contribution: { kind: "gratuito" } | { kind: "voluntario" } | { kind: "valor"; label: string };
  groupId: GroupId;
  status: EventStatus;
  confirmedPeople: ConfirmedPerson[];
  confirmationAccess: "list" | "count" | "none";
  canViewNewcomers?: boolean;
  canEdit?: boolean;
  guidance?: string[] | undefined;
  contacts?: EventContact[];
  /** Preset key ("bread" | "music") or an image URL chosen during editing. */
  cover?: string | undefined;
  confirmationsOpen?: boolean;
  capacity?: number | undefined;
  deadline?: Date | undefined;
  /** Own visual identity; falls back to the first audience group. Changing audience never changes it. */
  symbol?: SymbolValue | undefined;
  color?: ColorKey | undefined;
  /** Whole community (["comunidade"]) or one or more groups; falls back to groupId. */
  audience?: GroupId[] | undefined;
}

export const eventAudience = (e: Pick<CommunityEvent, "audience" | "groupId">): GroupId[] =>
  e.audience?.length ? e.audience : [e.groupId];

/** Fixed reference moment so server and browser derive the same states. */
export const referenceNow = new Date("2026-09-29T08:00:00-03:00");

export type PresenceState = "canceled" | "confirmed" | "full" | "closed" | "paused" | "open";

export function presenceState(e: CommunityEvent): PresenceState {
  const people = e.confirmedPeople ?? [];
  if (e.status === "canceled") return "canceled";
  if (people.some((p) => p.initials === member.initials)) return "confirmed";
  if (e.status === "full" || (e.capacity != null && people.length >= e.capacity)) return "full";
  if (
    e.status === "closed" ||
    (e.deadline && e.deadline.getTime() <= referenceNow.getTime()) ||
    e.date.getTime() <= referenceNow.getTime()
  )
    return "closed";
  if (e.confirmationsOpen === false) return "paused";
  return "open";
}

export const community = {
  name: "Comunidade Vila Serena",
  neighborhood: "Jardim das Acácias",
};

export const member = {
  name: "Mariana",
  initials: "MS",
  canCreateEvents: true,
  /** Start events from templates. */
  canUseTemplates: true,
  /** Create, edit, copy and delete templates (separate from using them). */
  canManageTemplates: true,
};

const people = {
  mariana: { name: "Mariana Souza", initials: "MS", phone: "(11) 98840-1256" },
  lucia: {
    name: "Lúcia Ferraz",
    initials: "LF",
    phone: "(11) 97422-8110",
    photo: "lucia" as const,
  },
  sergio: { name: "Sérgio Antunes", initials: "SA", phone: "(11) 98812-4477" },
  bia: { name: "Beatriz Nogueira", initials: "BN", phone: "(11) 98155-3308" },
  tiago: { name: "Tiago Reis", initials: "TR", phone: "(11) 99774-5162" },
  rosa: { name: "Rosa Campos", initials: "RC", phone: "(11) 98230-7745" },
  paulo: { name: "Paulo Mendes", initials: "PM", phone: "(11) 99103-6284", newcomer: true },
  aline: { name: "Aline Costa", initials: "AC", phone: "(11) 98416-7032", newcomer: true },
};

export const groups: Record<GroupId, CommunityGroup> = {
  comunidade: {
    id: "comunidade",
    name: "Comunidade",
    description: "Encontros e informações para todos.",
  },
  jovens: {
    id: "jovens",
    name: "Jovens",
    description: "Música, amizade e encontros para compartilhar a vida.",
  },
  coral: {
    id: "coral",
    name: "Coral",
    description: "Vozes que se encontram para ensaiar e cantar juntas.",
    participates: true,
  },
  acolhimento: {
    id: "acolhimento",
    name: "Acolhimento",
    description: "Boas-vindas e cuidado com quem chega à comunidade.",
  },
  oracao: {
    id: "oracao",
    name: "Oração",
    description: "Momentos de fé, escuta e oração em comunidade.",
    participates: true,
  },
  convivencia: {
    id: "convivencia",
    name: "Convivência",
    description: "Conversas, oficinas e refeições para estar perto.",
    participates: true,
  },
};

export const seedEvents: CommunityEvent[] = [
  {
    id: "ensaio-coral",
    title: "Ensaio do Coral",
    date: new Date("2026-09-29T10:00:00-03:00"),
    location: "Salão da Comunidade",
    contribution: { kind: "gratuito" },
    groupId: "coral",
    status: "open",
    capacity: 12,
    confirmedPeople: [people.mariana, people.lucia, people.sergio, people.paulo],
    confirmationAccess: "list",
    canViewNewcomers: true,
    cover: "bread",
    canEdit: true,
    guidance: [
      "Separe 15 minutos em casa para revisar o repertório novo.",
      "A apostila do 2º semestre fica na mesa de entrada.",
      "Chegue 10 minutos antes para afinarmos juntos.",
    ],
    contacts: [
      { name: "Sérgio Antunes", role: "Regente", phone: "(11) 98812-4477" },
      { name: "Cida Moreira", role: "Coordenação", phone: "(11) 99601-2233" },
    ],
  },
  {
    id: "oficina-pao",
    title: "Oficina de Pão & Conversa",
    date: new Date("2026-09-29T15:00:00-03:00"),
    location: "Casa da Dona Lúcia — Rua das Acácias, 120",
    contribution: { kind: "voluntario" },
    groupId: "convivencia",
    status: "open",
    capacity: 8,
    confirmedPeople: [people.lucia, people.bia, people.aline],
    confirmationAccess: "list",
    canViewNewcomers: true,
    guidance: [
      "Não precisa saber assar — a ideia é aprender juntos.",
      "Traga uma vasilha para levar a massa para casa.",
      "Crianças são bem-vindas, com acompanhamento.",
    ],
    contacts: [
      { name: "Dona Lúcia Ferraz", role: "Anfitriã", phone: "(11) 97422-8110", photo: "lucia" },
    ],
  },
  {
    id: "circulo-oracao",
    title: "Círculo de Oração",
    date: new Date("2026-10-01T19:30:00-03:00"),
    location: "Capela",
    contribution: { kind: "gratuito" },
    groupId: "oracao",
    status: "closed",
    confirmedPeople: [people.sergio, people.rosa, people.paulo],
    confirmationAccess: "count",
    canEdit: true,
    guidance: ["Entrada silenciosa a partir das 19h15, para não interromper a oração inicial."],
    contacts: [{ name: "Pe. Anselmo", role: "Acompanhamento", phone: "(11) 3355-1902" }],
  },
  {
    id: "noite-louvor",
    title: "Noite de Louvor dos Jovens",
    date: new Date("2026-10-03T19:00:00-03:00"),
    location: "Salão da Comunidade",
    contribution: { kind: "voluntario" },
    groupId: "jovens",
    status: "open",
    confirmedPeople: [people.bia, people.tiago, people.aline],
    confirmationAccess: "list",
    canViewNewcomers: false,
    cover: "music",
    guidance: [
      "Traga um lanche para dividir no fim da noite.",
      "Quem toca algum instrumento, chegue às 18h para o teste de som.",
    ],
    contacts: [
      { name: "Bia Nogueira", role: "Liderança jovem", phone: "(11) 98155-3308" },
      { name: "Tiago Reis", role: "Liderança jovem", phone: "(11) 99774-5162" },
    ],
  },
  {
    id: "almoco-comunidade",
    title: "Almoço da Comunidade",
    date: new Date("2026-10-05T12:00:00-03:00"),
    location: "Quadra coberta",
    contribution: { kind: "valor", label: "R$ 25 por pessoa" },
    groupId: "convivencia",
    status: "open",
    capacity: 6,
    confirmedPeople: [
      people.lucia,
      people.sergio,
      people.bia,
      people.tiago,
      people.rosa,
      people.paulo,
    ],
    confirmationAccess: "none",
    guidance: ["Cada família leva seu refrigerante ou suco; a comida fica por conta da equipe."],
    contacts: [{ name: "Cida Moreira", role: "Coordenação", phone: "(11) 99601-2233" }],
  },
  {
    id: "caminhada-acolhida",
    title: "Caminhada de Boas-Vindas",
    date: new Date("2026-10-10T08:00:00-03:00"),
    location: "Portão principal do Parque Central",
    contribution: { kind: "voluntario" },
    groupId: "acolhimento",
    status: "canceled",
    confirmedPeople: [],
    confirmationAccess: "count",
    guidance: ["Passeio leve de uma hora para conhecer as famílias que chegaram este ano."],
    contacts: [{ name: "Rosa Campos", role: "Equipe de Acolhimento", phone: "(11) 98230-7745" }],
  },
];
