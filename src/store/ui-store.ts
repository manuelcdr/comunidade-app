/** What is open over the pages and may be opened from anywhere. Never saved. */
import { useSyncExternalStore } from "react";
import type { EntryKind, EventContact } from "@/domain/types";

/** Whose profile is open. */
export interface OpenPerson {
  personId?: string | undefined;
  /** Contact copied into an event, used when the person left the directory. */
  contact?: EventContact | undefined;
  /** Opened as someone to talk to (organizer, responsible): the WhatsApp is always shown. */
  reference?: boolean | undefined;
}

/** Groups shown in Comunidade: all of them, the ones that give accesses or the archived ones. */
export type GroupFilter = "all" | "powered" | "archived";

interface UiState {
  /** Profile of someone. */
  person: OpenPerson | null;
  /** "Meu perfil" */
  profileOpen: boolean;
  /** "Modo de teste" */
  personaOpen: boolean;
  /** Team area of one of the ways in, over the page Comunidade. */
  entry: EntryKind | null;
  /** Search and filter of the groups, kept while the person opens one and comes back. */
  groupQuery: string;
  groupFilter: GroupFilter;
  /** Color being tried in the settings, before saving. */
  themePreview: string | null;
}

let state: UiState = {
  person: null,
  profileOpen: false,
  personaOpen: false,
  entry: null,
  groupQuery: "",
  groupFilter: "all",
  themePreview: null,
};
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
