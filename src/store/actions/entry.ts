import {
  accept,
  decline,
  moveTo,
  removeTalk,
  reopen,
  reschedule,
  scheduleError,
  welcomeIn,
  type Acceptance,
} from "@/domain/entry";
import type { EntryKind, EntryRequest, EntrySetup, Talk, TermChoice } from "@/domain/types";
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
    const error =
      request.kind === "welcome"
        ? scheduleError(s, welcomeIn(s.settings, s.entrySetup.welcome), request, new Date())
        : null;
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
  moveTo: (id: string, kind: EntryKind) =>
    appStore.set((s) => ({ requests: moveTo(s.requests, id, kind) })),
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
  save: (setup: Partial<EntrySetup>, newcomerTerm: TermChoice) =>
    appStore.set((s) => ({
      entrySetup: { ...s.entrySetup, ...setup },
      settings: { ...s.settings, newcomerTerm },
    })),
};
