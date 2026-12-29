import {
  referenceNow,
  type CommunityEvent,
  type EventContact,
  type GroupId,
} from "@/data/community";
import type { ColorKey } from "@/lib/group-rules";
import type { SymbolValue } from "@/lib/symbols";
import { fromSpParts, spParts } from "@/lib/sp-date";

/** Reusable starting configuration. Never holds dates, absolute deadlines or presence records. */
export interface EventTemplate {
  id: string;
  title: string;
  symbol?: SymbolValue | undefined;
  color?: ColorKey | undefined;
  cover?: string | undefined;
  location: string;
  /** Usual time, "HH:MM" in São Paulo. */
  time?: string | undefined;
  contribution: CommunityEvent["contribution"];
  guidance: string[];
  capacity?: number | undefined;
  confirmationsOpen: boolean;
  organizers: EventContact[];
  /** Suggested audience only; the template stays available to everyone allowed to use templates. */
  audience: GroupId[];
}

export const seedTemplates: EventTemplate[] = [
  {
    id: "modelo-ensaio",
    title: "Ensaio do coral",
    symbol: { kind: "icon", name: "music-notes" },
    color: "coral",
    location: "Salão paroquial",
    time: "19:30",
    contribution: { kind: "gratuito" },
    guidance: ["Traga sua pasta de partituras."],
    confirmationsOpen: true,
    organizers: [
      {
        personId: "sergio",
        name: "Sérgio Antunes",
        role: "Regente do coral",
        phone: "(11) 98812-4477",
      },
    ],
    audience: ["coral"],
  },
  {
    id: "modelo-oficina",
    title: "Oficina de pão caseiro",
    cover: "bread",
    symbol: { kind: "icon", name: "fork-knife" },
    color: "convivencia",
    location: "Cozinha comunitária",
    time: "15:00",
    contribution: { kind: "valor", label: "R$ 15 por pessoa" },
    guidance: ["Use roupas confortáveis.", "Traga um pote com tampa."],
    capacity: 12,
    confirmationsOpen: true,
    organizers: [],
    audience: ["comunidade"],
  },
];

const clone = <T>(value: T): T => structuredClone(value);

export function eventFromTemplate(t: EventTemplate, base: CommunityEvent): CommunityEvent {
  const day = spParts(base.date).date;
  const date = (t.time && fromSpParts(day, t.time)) || base.date;
  const audience = clone(t.audience.length ? t.audience : ["comunidade" as GroupId]);
  return {
    ...base,
    title: t.title,
    symbol: clone(t.symbol),
    color: t.color,
    cover: t.cover,
    location: t.location,
    date,
    contribution: clone(t.contribution),
    guidance: [...t.guidance],
    capacity: t.capacity,
    confirmationsOpen: t.confirmationsOpen,
    contacts: clone(t.organizers),
    audience,
    groupId: audience[0]!,
  };
}

export function templateFromEvent(e: CommunityEvent, id = `modelo-${Date.now()}`): EventTemplate {
  return {
    id,
    title: e.title,
    symbol: clone(e.symbol),
    color: e.color,
    cover: e.cover,
    location: e.location,
    time: spParts(e.date).time,
    contribution: clone(e.contribution),
    guidance: [...(e.guidance ?? [])],
    capacity: e.capacity,
    confirmationsOpen: e.confirmationsOpen !== false,
    organizers: clone(e.contacts ?? []),
    audience: clone(e.audience?.length ? e.audience : [e.groupId]),
  };
}

/** Event-shaped draft used to edit a template in the shared form. */
export function draftFromTemplate(t: EventTemplate): CommunityEvent {
  const base: CommunityEvent = {
    id: t.id,
    title: "",
    date: new Date(referenceNow),
    location: "",
    contribution: { kind: "gratuito" },
    groupId: "comunidade",
    status: "open",
    confirmedPeople: [],
    confirmationAccess: "list",
    canEdit: true,
  };
  return eventFromTemplate(t, base);
}

/** Copy keeps reusable information; clears date, deadline and participation. */
export function copyEvent(e: CommunityEvent, id = `encontro-${Date.now()}`): CommunityEvent {
  const date =
    fromSpParts(spParts(referenceNow).date, spParts(e.date).time) ?? new Date(referenceNow);
  return {
    ...clone({ ...e, date: undefined as unknown as Date, deadline: undefined }),
    id,
    date,
    deadline: undefined,
    confirmedPeople: [],
    status: "open",
    canEdit: true,
  };
}

export const copyTemplate = (t: EventTemplate, id = `modelo-${Date.now()}`): EventTemplate => ({
  ...clone(t),
  id,
  title: `${t.title} (cópia)`,
});
