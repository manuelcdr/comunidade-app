import { dayOf, fromSpParts, spParts } from "@/domain/dates";
import { newId } from "@/domain/ids";
import { blankEvent } from "@/domain/new-event";
import type { CommunityEvent, EventTemplate, GroupId } from "@/domain/types";

/** Applies a template over a blank event. The audience is limited to what the person may choose. */
export function eventFromTemplate(
  t: EventTemplate,
  base: CommunityEvent,
  allowed?: GroupId[],
): CommunityEvent {
  const date = (t.time && fromSpParts(dayOf(base.date), t.time)) || base.date;
  const audience = t.audience.filter((id) => !allowed || allowed.includes(id));
  return {
    ...base,
    title: t.title,
    symbol: structuredClone(t.symbol),
    color: t.color,
    cover: t.cover,
    location: t.location,
    date,
    contribution: structuredClone(t.contribution),
    guidance: [...t.guidance],
    capacity: t.capacity,
    confirmationsOpen: t.confirmationsOpen,
    welcome: t.welcome,
    contacts: structuredClone(t.organizers),
    audience: audience.length ? audience : [...base.audience],
    controls: { ...t.controls },
  };
}

export function templateFromEvent(e: CommunityEvent, id = newId("modelo")): EventTemplate {
  return {
    id,
    title: e.title,
    symbol: structuredClone(e.symbol),
    color: e.color,
    cover: e.cover,
    location: e.location,
    time: spParts(e.date).time,
    contribution: structuredClone(e.contribution),
    guidance: [...e.guidance],
    capacity: e.capacity,
    confirmationsOpen: e.confirmationsOpen,
    welcome: e.welcome,
    organizers: structuredClone(e.contacts),
    audience: [...e.audience],
    controls: { ...e.controls },
  };
}

/** Event-shaped draft used to edit a template in the shared form. */
export const draftFromTemplate = (t: EventTemplate, now: Date): CommunityEvent =>
  eventFromTemplate(t, blankEvent(now, { id: t.id }));

export const copyTemplate = (t: EventTemplate): EventTemplate => ({
  ...structuredClone(t),
  id: newId("modelo"),
  title: `${t.title} (cópia)`,
});
