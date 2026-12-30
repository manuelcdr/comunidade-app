import { useMemo, useSyncExternalStore } from "react";
import { COMMUNITY, type CommunityEvent, type GroupId, type Person } from "@/data/community";
import { createSeed, seedEventIds, type AppData } from "@/data/seed";
import { createContext, hasStarted, removePerson, type RuleContext } from "@/lib/event-rules";
import type { EventTemplate } from "@/lib/event-templates";
import {
  groupPermissions,
  isGeneralAdmin,
  normalizeRoles,
  type GroupMap,
  type GroupState,
} from "@/lib/group-rules";
import { callName } from "@/lib/people";
import { spParts } from "@/lib/sp-date";
import { wordsFor } from "@/lib/terms";

export type CancelStyle = "hold" | "tap";

export interface AppState extends AppData {
  /** Who is using the app. Stands in for the login while there is none. */
  viewer: string;
  /** Way of giving up on an event, under comparison. */
  cancelStyle: CancelStyle;
  /** São Paulo day the example dates are relative to. */
  day: string;
  /** Moment used by every rule; refreshed while the app is open. */
  now: Date;
  /** False on the server and until the browser copy is read. */
  ready: boolean;
}

const KEY = "comunidade-app:v1";
const DEFAULT_VIEWER = "mariana";
const DAY = 86_400_000;

const fresh = (now: Date): AppState => ({
  ...createSeed(now),
  viewer: DEFAULT_VIEWER,
  cancelStyle: "hold",
  day: spParts(now).date,
  now,
  ready: true,
});

export const everyoneOf = (people: Person[]) =>
  people.filter((p) => p.active).map((p) => p.personId);

/* ---------- Browser copy ---------- */

/** Dates are tagged, so they come back as dates and nothing else does. */
function pack(value: unknown): unknown {
  if (value instanceof Date) return { $date: value.toISOString() };
  if (Array.isArray(value)) return value.map(pack);
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, pack(v)]));
  return value;
}

export const serialize = ({ now: _now, ready: _ready, ...saved }: AppState) =>
  JSON.stringify(pack(saved));

/** Example events keep their distance from today; events created by people keep their dates. */
export function shiftExample(events: CommunityEvent[], days: number): CommunityEvent[] {
  if (!days) return events;
  const move = (d: Date) => new Date(d.getTime() + days * DAY);
  return events.map((e) =>
    seedEventIds.has(e.id)
      ? {
          ...e,
          date: move(e.date),
          deadline: e.deadline && move(e.deadline),
          log: e.log.map((l) => ({ ...l, at: move(l.at) })),
        }
      : e,
  );
}

export function deserialize(text: string, now: Date): AppState | null {
  try {
    const saved = JSON.parse(text, (_key, value: unknown) =>
      value && typeof value === "object" && "$date" in value
        ? new Date(String((value as { $date: unknown }).$date))
        : value,
    ) as Partial<AppState>;
    if (!saved.people?.length || !saved.groups?.[COMMUNITY] || !saved.events || !saved.settings)
      return null;
    const today = spParts(now).date;
    const days = Math.round((Date.parse(today) - Date.parse(saved.day ?? today)) / DAY);
    return {
      ...fresh(now),
      ...saved,
      events: shiftExample(saved.events, days),
      day: today,
      now,
      ready: true,
    };
  } catch {
    return null;
  }
}

/* ---------- Store ---------- */

/** Static text only: nothing here depends on the date, so server and browser match. */
const serverState: AppState = { ...fresh(new Date("2026-01-15T15:00:00Z")), ready: false };
let state: AppState = serverState;
const listeners = new Set<() => void>();
let onSaveError: (() => void) | null = null;

const emit = () => listeners.forEach((listener) => listener());

function save() {
  try {
    localStorage.setItem(KEY, serialize(state));
  } catch {
    onSaveError?.();
  }
}

/** The person in use must exist; otherwise the general administration takes over. */
function settle(next: AppState): AppState {
  const everyone = everyoneOf(next.people);
  const groups = normalizeRoles(next.groups, everyone);
  const viewer = everyone.includes(next.viewer)
    ? next.viewer
    : (groups[COMMUNITY]?.admins[0] ?? everyone[0] ?? next.viewer);
  return { ...next, groups, viewer };
}

export const appStore = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  /** Reads the browser copy once the page is on screen. */
  start(whenFull: () => void) {
    onSaveError = whenFull;
    const now = new Date();
    let text: string | null = null;
    try {
      text = localStorage.getItem(KEY);
    } catch {
      text = null;
    }
    state = settle((text && deserialize(text, now)) || fresh(now));
    emit();
    const tick = () => {
      state = { ...state, now: new Date() };
      emit();
    };
    const timer = setInterval(tick, 30_000);
    const onVisible = () => document.visibilityState === "visible" && tick();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  },
  set(change: (current: AppState) => Partial<AppState>) {
    state = settle({ ...state, ...change(state), now: new Date() });
    save();
    emit();
  },
  reset() {
    state = { ...fresh(new Date()), viewer: state.viewer, cancelStyle: state.cancelStyle };
    state = settle(state);
    save();
    emit();
  },
  setGroups(change: (groups: GroupMap, everyone: string[]) => GroupMap) {
    appStore.set((s) => ({ groups: change(s.groups, everyoneOf(s.people)) }));
  },
  patchGroup(id: GroupId, patch: Partial<GroupState>) {
    appStore.setGroups((groups) => ({ ...groups, [id]: { ...groups[id]!, ...patch } }));
  },
  saveEvent(event: CommunityEvent) {
    appStore.set((s) => ({
      events: s.events.some((e) => e.id === event.id)
        ? s.events.map((e) => (e.id === event.id ? event : e))
        : [...s.events, event],
    }));
  },
  changeEvent(id: string, change: (event: CommunityEvent, now: Date) => CommunityEvent) {
    const now = new Date();
    appStore.set((s) => ({ events: s.events.map((e) => (e.id === id ? change(e, now) : e)) }));
  },
  deleteEvent(id: string) {
    appStore.set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
  },
  saveTemplate(template: EventTemplate) {
    appStore.set((s) => ({
      templates: s.templates.some((t) => t.id === template.id)
        ? s.templates.map((t) => (t.id === template.id ? template : t))
        : [...s.templates, template],
    }));
  },
  deleteTemplate(id: string) {
    appStore.set((s) => ({ templates: s.templates.filter((t) => t.id !== id) }));
  },
  savePerson(person: Person) {
    appStore.set((s) => ({
      people: s.people.some((p) => p.personId === person.personId)
        ? s.people.map((p) => (p.personId === person.personId ? person : p))
        : [...s.people, person],
    }));
  },
};

/**
 * Stops the registration: the person leaves the lists, the groups and the events that did not
 * happen yet. Coming back later does not silently bring accesses back.
 */
export function deactivatePerson(s: AppState, id: string): Partial<AppState> {
  const person = findPerson(s.people, id);
  if (!person) return {};
  const now = new Date();
  const without = (list: string[]) => list.filter((other) => other !== id);
  return {
    people: s.people.map((p) => (p.personId === id ? { ...p, active: false } : p)),
    groups: Object.fromEntries(
      Object.entries(s.groups).map(([key, g]) => [
        key,
        {
          ...g,
          members: without(g.members),
          admins: without(g.admins),
          responsibles: without(g.responsibles),
        },
      ]),
    ),
    events: s.events.map((e) =>
      hasStarted(e, now) ? e : removePerson(e, id, person.name, s.viewer, now),
    ),
  };
}

/* ---------- Hooks ---------- */

export const useApp = () =>
  useSyncExternalStore(appStore.subscribe, appStore.get, () => serverState);

export function contextOf(s: AppState): RuleContext {
  return createContext({
    groups: s.groups,
    everyone: everyoneOf(s.people),
    viewer: s.viewer,
    modules: s.settings.modules,
    now: s.now,
  });
}

export function useRules(): RuleContext {
  const s = useApp();
  return useMemo(() => contextOf(s), [s]);
}

export const useWords = () => wordsFor(useApp().settings.term);

export const permissionsFor = (ctx: RuleContext, id: GroupId) =>
  groupPermissions(ctx.groups, id, ctx.viewer, ctx.everyone);

export function findPerson(people: Person[], id: string | undefined) {
  return id ? people.find((p) => p.personId === id) : undefined;
}

export const nameOf = (people: Person[], id: string) => {
  const p = findPerson(people, id);
  return p ? callName(p) : "Alguém";
};

/** Plain-language summary of what a person is in the community, used by "Ver como". */
export function describePerson(ctx: RuleContext, person: Person): string {
  if (isGeneralAdmin(ctx.groups, person.personId)) return "Administração geral";
  const own = Object.values(ctx.groups).filter(
    (g) => g.id !== COMMUNITY && !g.archived && g.admins.includes(person.personId),
  );
  const teams = Object.values(ctx.groups).filter(
    (g) => !g.archived && g.accesses.length && g.members.includes(person.personId),
  );
  const parts = [
    own.length && `Administra ${own.map((g) => g.name).join(" e ")}`,
    teams.length && `Tem os acessos de ${teams.map((g) => g.name).join(" e ")}`,
  ].filter(Boolean);
  if (parts.length) return parts.join(" · ");
  return person.newcomer ? "Novato, só participa" : "Só participa";
}
