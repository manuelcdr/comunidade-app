import { stampNewcomer } from "@/domain/newcomers";
import { findPerson } from "@/domain/people";
import { deactivatePerson } from "@/domain/registration";
import type { Person } from "@/domain/types";
import { appStore } from "@/store/app-store";

export const peopleActions = {
  save: (person: Person) =>
    appStore.set((s, now) => {
      const before = findPerson(s.people, person.personId);
      const next: Person = {
        ...stampNewcomer(person, before, now),
        // Whoever was registered by somebody else completes the own data when saving it.
        incomplete: person.personId === s.viewer ? undefined : before ? before.incomplete : true,
      };
      return {
        people: before
          ? s.people.map((p) => (p.personId === next.personId ? next : p))
          : [...s.people, next],
      };
    }),
  deactivate: (id: string) => appStore.set((s, now) => deactivatePerson(s, id, s.viewer, now)),
};
