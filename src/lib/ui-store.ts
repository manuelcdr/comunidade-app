import { useSyncExternalStore } from "react";
import type { EventContact } from "@/data/community";

/** Sheets that may open from anywhere. Never persisted. */
export interface OpenPerson {
  personId?: string | undefined;
  /** Contact copied into an event, used when the person left the directory. */
  contact?: EventContact | undefined;
  /** Opened as someone to talk to (organizer, responsible): the WhatsApp is always shown. */
  reference?: boolean | undefined;
}

interface UiState {
  person: OpenPerson | null;
  profileOpen: boolean;
  personaOpen: boolean;
}

let state: UiState = { person: null, profileOpen: false, personaOpen: false };
const listeners = new Set<() => void>();

export const ui = {
  get: () => state,
  set(patch: Partial<UiState>) {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  openPerson: (person: OpenPerson) => ui.set({ person }),
};

const initial = state;
export const useUi = () => useSyncExternalStore(ui.subscribe, ui.get, () => initial);
