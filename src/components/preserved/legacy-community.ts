/** Formato de dados congelado da edição no próprio card (módulo preservado e inativo). */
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

const member = { initials: "MS" };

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
