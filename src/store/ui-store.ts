/** What is open over the pages and may be opened from anywhere. Never saved. */
import { useSyncExternalStore } from "react";
import type { EventContact } from "@/domain/types";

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
  /** The agenda shows what has already happened. */
  pastEvents: boolean;
  /** Search and filter of the groups, kept while the person opens one and comes back. */
  groupSearch: boolean;
  groupQuery: string;
  groupFilter: GroupFilter;
  /** Tab of the welcome, kept while the person opens a request and comes back. */
  entryTab: "talks" | "people";
  /** Color being tried in the settings, before saving. */
  themePreview: string | null;
}

let state: UiState = {
  person: null,
  profileOpen: false,
  personaOpen: false,
  pastEvents: false,
  groupSearch: false,
  groupQuery: "",
  groupFilter: "all",
  entryTab: "talks",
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
