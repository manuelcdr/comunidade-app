import {
  accept,
  decline,
  moveTo,
  removeTalk,
  reopen,
  reschedule,
  scheduleError,
  type Acceptance,
} from "@/domain/entry";
import { removeWay, saveWay, wayIn, wayOf } from "@/domain/entry-ways";
import type { EntryRequest, EntrySetup, EntryWay, Talk, WayId } from "@/domain/types";
import { appStore } from "@/store/app-store";

const patch = (id: string, values: Partial<EntryRequest>) =>
  appStore.set((s) => ({
    requests: s.requests.map((r) => (r.id === id ? { ...r, ...values } : r)),
  }));

/** Public pages: whoever sends is not using the app yet. */
export const entryActions = {
  /** Says what is no longer available instead of sending. */
  send(request: EntryRequest): "event" | "talk" | null {
    const s = appStore.get();
    const way = wayOf(s.entrySetup, request.way);
    const error = way ? scheduleError(s, wayIn(s.settings, way), request, new Date()) : null;
    if (!error) appStore.set((now) => ({ requests: [...now.requests, request] }));
    return error;
  },
};

/** Changes by the team, signed with whoever is using the app. */
export const requestActions = {
  accept: (id: string, choice: Acceptance) =>
    appStore.set((s, now) => accept(s, id, choice, s.viewer, now)),
  decline: (id: string) =>
    appStore.set((s, now) => ({ requests: decline(s.requests, id, s.viewer, now) })),
  reopen: (id: string) => appStore.set((s) => ({ requests: reopen(s.requests, id) })),
  reschedule: (id: string, choice: Pick<EntryRequest, "eventId" | "talkId">) =>
    appStore.set((s) => ({ requests: reschedule(s.requests, id, choice) })),
  markMissed: (id: string) => patch(id, { missedTalk: true }),
  moveTo: (id: string, way: EntryWay) => appStore.set((s) => ({ requests: moveTo(s, id, way) })),
  saveNotes: (id: string, notes: string) =>
    patch(id, { notes, notesBy: appStore.get().viewer, notesAt: new Date() }),
};

export const talkActions = {
  save: (talk: Talk) =>
    appStore.set((s) => ({
      talks: s.talks.some((t) => t.id === talk.id)
        ? s.talks.map((t) => (t.id === talk.id ? talk : t))
        : [...s.talks, talk],
    })),
  remove: (id: string) => appStore.set((s) => removeTalk(s, id)),
};

export const setupActions = {
  save: (setup: Partial<EntrySetup>) =>
    appStore.set((s) => ({ entrySetup: { ...s.entrySetup, ...setup } })),
  /** Answers with its id, which a new one only has now. */
  saveWay(way: EntryWay): WayId {
    appStore.set((s) => ({ entrySetup: saveWay(s.entrySetup, way) }));
    return way.id || appStore.get().entrySetup.ways.at(-1)!.id;
  },
  removeWay: (id: WayId) => appStore.set((s) => ({ entrySetup: removeWay(s, id) })),
};
