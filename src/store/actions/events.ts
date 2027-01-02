import {
  adjustLine,
  applyForm,
  cancelEvent,
  includePerson,
  markPresence,
  reactivateEvent,
  removePerson,
} from "@/domain/events";
import { copyTemplate } from "@/domain/templates";
import type { CommunityEvent, EventContact, EventTemplate, LineAdjustment } from "@/domain/types";
import { appStore } from "@/store/app-store";

/** A change over the latest version of the event, whatever the screen had in hand. */
export type EventChange = (event: CommunityEvent, now: Date) => CommunityEvent;

const change = (id: string, apply: EventChange) =>
  appStore.set((s, now) => ({ events: s.events.map((e) => (e.id === id ? apply(e, now) : e)) }));

export const eventActions = {
  create: (event: CommunityEvent) => appStore.set((s) => ({ events: [...s.events, event] })),
  saveForm: (form: CommunityEvent) => change(form.id, (e) => applyForm(e, form)),
  cancel: (id: string, reason: string) => change(id, (e) => cancelEvent(e, reason)),
  reactivate: (id: string) => change(id, reactivateEvent),
  remove: (id: string) => appStore.set((s) => ({ events: s.events.filter((e) => e.id !== id) })),
};

/** Changes by someone who takes care of the event are signed with whoever is using the app. */
export const presenceActions = {
  /** Own presence, decided on the card with the rules of `domain/events.ts`. */
  change,
  include: (id: string, people: EventContact[]) =>
    change(id, (event, now) =>
      people.reduce(
        (e, p) =>
          p.personId ? includePerson(e, p.personId, p.name, appStore.get().viewer, now) : e,
        event,
      ),
    ),
  remove: (id: string, person: { personId: string; name: string }) =>
    change(id, (e, now) =>
      removePerson(e, person.personId, person.name, appStore.get().viewer, now),
    ),
  mark: (
    id: string,
    line: { person: string; guestId?: string | undefined; name: string },
    attended: boolean,
  ) => change(id, (e, now) => markPresence(e, line, attended, appStore.get().viewer, now)),
  adjust: (id: string, line: { person: string; name: string }, adjustment: LineAdjustment) =>
    change(id, (e, now) => adjustLine(e, line, adjustment, appStore.get().viewer, now)),
};

export const templateActions = {
  save: (template: EventTemplate) =>
    appStore.set((s) => ({
      templates: s.templates.some((t) => t.id === template.id)
        ? s.templates.map((t) => (t.id === template.id ? template : t))
        : [...s.templates, template],
    })),
  copy: (template: EventTemplate) => templateActions.save(copyTemplate(template)),
  remove: (id: string) =>
    appStore.set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),
};
