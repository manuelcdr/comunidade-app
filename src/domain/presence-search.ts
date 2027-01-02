import { searchPeople } from "@/domain/people";
import { byName, plain } from "@/domain/text";
import type { CommunityEvent, Confirmation, Person } from "@/domain/types";

/**
 * One search for the list of an event: who is already in it (also found by the name of a guest)
 * and who may still be added. Without anything typed, only the list.
 */
export function searchPresence(event: CommunityEvent, people: Person[], query: string) {
  const term = plain(query).trim();
  const found = new Set(searchPeople(people, query.trim()).map((p) => p.personId));
  const confirmations = new Map(event.confirmations.map((c) => [c.personId, c]));
  const listed: { person: Person; confirmation: Confirmation }[] = [];
  const others: Person[] = [];
  for (const person of [...people].sort(byName)) {
    const confirmation = confirmations.get(person.personId);
    if (confirmation) {
      if (
        found.has(person.personId) ||
        confirmation.guests.some((g) => plain(g.name).includes(term))
      )
        listed.push({ person, confirmation });
    } else if (term && person.active && found.has(person.personId)) others.push(person);
  }
  return { listed, others };
}
