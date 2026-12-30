import { deactivatePerson } from "@/domain/registration";
import type { Person } from "@/domain/types";
import { appStore } from "@/store/app-store";

export const peopleActions = {
  save: (person: Person) =>
    appStore.set((s) => ({
      people: s.people.some((p) => p.personId === person.personId)
        ? s.people.map((p) => (p.personId === person.personId ? person : p))
        : [...s.people, person],
    })),
  deactivate: (id: string) => appStore.set((s, now) => deactivatePerson(s, id, s.viewer, now)),
};
