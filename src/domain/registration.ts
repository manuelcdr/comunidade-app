import { dayOf } from "@/domain/dates";
import { hasStarted, removePerson } from "@/domain/events";
import { findPerson, formatPhone, initialsOf, isValidPhone, phoneOwner } from "@/domain/people";
import type { CommunityData, Person } from "@/domain/types";

/** Finished registration, or the message explaining what is missing. */
export function readRegistration(
  draft: Person,
  {
    people,
    now,
    namesOwner,
  }: {
    people: Person[];
    now: Date;
    /** Only whoever takes care of registrations may know who already has the telephone. */
    namesOwner: boolean;
  },
): { person: Person } | { error: string } {
  const name = draft.name.trim().replace(/\s+/g, " ");
  if (!name) return { error: "Escreva o nome." };
  if (!isValidPhone(draft.phone))
    return { error: "Escreva o telefone com DDD, como (11) 98765-4321." };
  const owner = phoneOwner(people, draft.phone, draft.personId);
  if (owner)
    return {
      error: namesOwner
        ? `Este telefone já é de ${owner.name}.`
        : "Este telefone já está em outro cadastro.",
    };
  if (draft.birthday && draft.birthday > dayOf(now))
    return { error: "O aniversário não pode ser uma data futura." };
  return {
    person: {
      ...draft,
      name,
      initials: initialsOf(name),
      nickname: draft.nickname?.trim() || undefined,
      phone: formatPhone(draft.phone),
      role: draft.role.trim(),
    },
  };
}

/**
 * Stops the registration: the person leaves the lists, the groups and the events that did not
 * happen yet. Coming back later does not silently bring accesses back.
 */
export function deactivatePerson<T extends Pick<CommunityData, "people" | "groups" | "events">>(
  data: T,
  id: string,
  by: string,
  now: Date,
): Pick<T, "people" | "groups" | "events"> {
  const person = findPerson(data.people, id);
  if (!person) return data;
  const without = (list: string[]) => list.filter((other) => other !== id);
  return {
    people: data.people.map((p) => (p.personId === id ? { ...p, active: false } : p)),
    groups: Object.fromEntries(
      Object.entries(data.groups).map(([key, g]) => [
        key,
        {
          ...g,
          members: without(g.members),
          leftOut: g.leftOut && without(g.leftOut),
          admins: without(g.admins),
          responsibles: without(g.responsibles),
        },
      ]),
    ),
    events: data.events.map((e) =>
      hasStarted(e, now) ? e : removePerson(e, id, person.name, by, now),
    ),
  };
}
