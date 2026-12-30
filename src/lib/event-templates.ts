import {
  COMMUNITY,
  defaultControls,
  type CommunityEvent,
  type EventContact,
  type EventControls,
  type GroupId,
} from "@/data/community";
import { newId } from "@/lib/event-rules";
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
  /** Explicit choices of the template win over the defaults of the group. */
  controls: EventControls;
}

const clone = <T>(value: T): T => structuredClone(value);

/** Tomorrow at 19:30: a sensible start that is never in the past. */
export function suggestedDate(now: Date): Date {
  const tomorrow = spParts(new Date(now.getTime() + 86_400_000)).date;
  return fromSpParts(tomorrow, "19:30") ?? now;
}

export const blankEvent = (now: Date, base: Partial<CommunityEvent> = {}): CommunityEvent => ({
  id: newId("encontro"),
  title: "",
  date: suggestedDate(now),
  location: "",
  contribution: { kind: "gratuito" },
  audience: [COMMUNITY],
  status: "active",
  confirmations: [],
  controls: { ...defaultControls },
  guidance: [],
  contacts: [],
  confirmationsOpen: true,
  log: [],
  ...base,
});

/** Applies a template over a blank event. The audience is limited to what the person may choose. */
export function eventFromTemplate(
  t: EventTemplate,
  base: CommunityEvent,
  allowed?: GroupId[],
): CommunityEvent {
  const date = (t.time && fromSpParts(spParts(base.date).date, t.time)) || base.date;
  const audience = t.audience.filter((id) => !allowed || allowed.includes(id));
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
    audience: audience.length ? audience : [...base.audience],
    controls: { ...t.controls },
  };
}

export function templateFromEvent(e: CommunityEvent, id = newId("modelo")): EventTemplate {
  return {
    id,
    title: e.title,
    symbol: clone(e.symbol),
    color: e.color,
    cover: e.cover,
    location: e.location,
    time: spParts(e.date).time,
    contribution: clone(e.contribution),
    guidance: [...e.guidance],
    capacity: e.capacity,
    confirmationsOpen: e.confirmationsOpen,
    organizers: clone(e.contacts),
    audience: [...e.audience],
    controls: { ...e.controls },
  };
}

/** Event-shaped draft used to edit a template in the shared form. */
export const draftFromTemplate = (t: EventTemplate, now: Date): CommunityEvent =>
  eventFromTemplate(t, blankEvent(now, { id: t.id }));

/** Copy keeps reusable information; clears date, deadline, participation and history. */
export function copyEvent(e: CommunityEvent, now: Date): CommunityEvent {
  const day = spParts(suggestedDate(now)).date;
  return {
    ...clone(e),
    id: newId("encontro"),
    date: fromSpParts(day, spParts(e.date).time) ?? suggestedDate(now),
    deadline: undefined,
    confirmations: [],
    status: "active",
    cancelReason: undefined,
    confirmationsOpen: true,
    log: [],
  };
}

export const copyTemplate = (t: EventTemplate): EventTemplate => ({
  ...clone(t),
  id: newId("modelo"),
  title: `${t.title} (cópia)`,
});
