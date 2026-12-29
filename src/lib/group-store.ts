import { useSyncExternalStore } from "react";
import type { GroupId } from "@/data/community";
import { peopleDirectory } from "@/data/organizers";
import {
  groupPermissions,
  normalizeRoles,
  type GroupMap,
  type GroupState,
} from "@/lib/group-rules";

/** The fictional person using the app. */
export const viewerId = "mariana";
export const everyone = () => peopleDirectory.map((person) => person.personId);

const grants = { assignAdmins: false, editAccess: true };

export const seedGroups: GroupMap = {
  comunidade: {
    id: "comunidade",
    name: "Toda a comunidade",
    description: "Encontros e informações para todos.",
    icon: { kind: "icon", name: "users" },
    color: "primary",
    whatsapp: "https://chat.whatsapp.com/VilaSerenaTodos01",
    visibility: "public",
    mode: "all",
    sources: [],
    members: [],
    admins: ["cida"],
    responsibles: ["cida", "rosa"],
    grants,
  },
  coral: {
    id: "coral",
    name: "Coral",
    description: "Vozes que se encontram para ensaiar e cantar juntas.",
    icon: { kind: "icon", name: "music-notes" },
    color: "coral",
    whatsapp: "https://chat.whatsapp.com/CoralVilaSerena22",
    visibility: "public",
    mode: "open",
    sources: [],
    members: ["mariana", "lucia", "sergio", "cida", "paulo"],
    admins: ["mariana", "sergio"],
    responsibles: ["sergio", "cida"],
    grants,
  },
  convivencia: {
    id: "convivencia",
    name: "Convivência",
    description: "Conversas, oficinas e refeições para estar perto.",
    icon: { kind: "icon", name: "fork-knife" },
    color: "convivencia",
    visibility: "public",
    mode: "groups",
    sources: ["coral", "oracao"],
    members: [],
    admins: [],
    responsibles: ["lucia", "cida"],
    grants,
  },
  oracao: {
    id: "oracao",
    name: "Oração",
    description: "Momentos de fé, escuta e oração em comunidade.",
    icon: { kind: "icon", name: "book-open" },
    color: "oracao",
    visibility: "public",
    mode: "managed",
    sources: [],
    members: ["mariana", "sergio", "rosa", "paulo", "anselmo"],
    admins: [],
    responsibles: [],
    grants,
  },
  jovens: {
    id: "jovens",
    name: "Jovens",
    description: "Música, amizade e encontros para compartilhar a vida.",
    icon: { kind: "icon", name: "fire" },
    color: "jovens",
    whatsapp: "https://chat.whatsapp.com/JovensVilaSerena3",
    visibility: "public",
    mode: "open",
    sources: [],
    members: ["bia", "tiago", "aline"],
    admins: ["bia"],
    responsibles: ["bia", "tiago"],
    grants,
  },
  acolhimento: {
    id: "acolhimento",
    name: "Acolhimento",
    description: "Boas-vindas e cuidado com quem chega à comunidade.",
    icon: { kind: "icon", name: "heart" },
    color: "acolhimento",
    visibility: "private",
    mode: "managed",
    sources: [],
    members: ["rosa", "paulo"],
    admins: ["rosa"],
    responsibles: ["rosa"],
    grants,
  },
};

interface GroupStoreState {
  groups: GroupMap;
  /** Demonstration switch: views the app as a community administrator. */
  communityAdmin: boolean;
  query: string;
}

const initialState: GroupStoreState = { groups: seedGroups, communityAdmin: false, query: "" };
let state = initialState;
const listeners = new Set<() => void>();

export const groupStore = {
  get: () => state,
  set(update: (current: GroupStoreState) => Partial<GroupStoreState>) {
    const next = { ...state, ...update(state) };
    state = { ...next, groups: normalizeRoles(next.groups, everyone()) };
    listeners.forEach((listener) => listener());
  },
  setGroups(groups: GroupMap) {
    groupStore.set(() => ({ groups }));
  },
  patchGroup(id: GroupId, patch: Partial<GroupState>) {
    groupStore.set((current) => ({
      groups: { ...current.groups, [id]: { ...current.groups[id], ...patch } },
    }));
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useGroupStore() {
  return useSyncExternalStore(groupStore.subscribe, groupStore.get, () => initialState);
}

export function permissionsFor(current: GroupStoreState, id: GroupId) {
  return groupPermissions(current.groups, id, viewerId, current.communityAdmin, everyone());
}
