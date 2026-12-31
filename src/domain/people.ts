import { plain } from "@/domain/text";
import type { EventContact, Person } from "@/domain/types";

/** Ids of the active people: the ones groups, lists and accesses take into account. */
export const everyoneOf = (people: Person[]) =>
  people.filter((p) => p.active).map((p) => p.personId);

export const findPerson = (people: Person[], id: string | undefined) =>
  id ? people.find((p) => p.personId === id) : undefined;

export const digits = (phone: string) => phone.replace(/\D/g, "");

/** Stable identity of a contact: the person when known, otherwise the telephone. */
export const personKey = (person: EventContact) => person.personId ?? digits(person.phone);

export function initialsOf(name: string) {
  const parts = name
    .split(" ")
    .filter((part) => part.length > 2 || (part && part === part.toUpperCase()));
  const picked = parts.length > 1 ? [parts[0]!, parts[parts.length - 1]!] : parts;
  return (
    picked
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

export const callName = (person: Pick<Person, "name" | "nickname">) =>
  person.nickname?.trim() || person.name.split(" ")[0] || person.name;

/** Short name for sentences, even when the person is no longer registered. */
export const nameOf = (people: Person[], id: string) => {
  const person = findPerson(people, id);
  return person ? callName(person) : "Alguém";
};

/** Finds by name, nickname or telephone. */
export function searchPeople<T extends Person>(people: T[], query: string): T[] {
  const term = plain(query);
  const number = digits(query);
  return people.filter(
    (p) =>
      plain(p.name).includes(term) ||
      plain(p.nickname ?? "").includes(term) ||
      (number.length >= 3 && digits(p.phone).includes(number)),
  );
}

/** One registration per telephone. */
export const phoneOwner = (people: Person[], phone: string, exceptId?: string) =>
  people.find((p) => p.personId !== exceptId && digits(p.phone) === digits(phone));

export const isValidPhone = (phone: string) => [10, 11].includes(digits(phone).length);

export function formatPhone(phone: string) {
  const d = digits(phone);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return phone.trim();
}

export const hasWhatsapp = (p: { whatsapp?: boolean | undefined }) => p.whatsapp !== false;

export const whatsappUrl = (phone: string) => `https://wa.me/55${digits(phone)}`;

export const toContact = (p: Person): EventContact => ({
  personId: p.personId,
  name: p.name,
  role: p.role,
  phone: p.phone,
  ...(hasWhatsapp(p) ? {} : { whatsapp: false }),
  ...(p.photo ? { photo: p.photo } : {}),
});

/** Snapshot of registered people as event contacts (no shared references). */
export const contactsOf = (people: Person[], ids: string[]): EventContact[] =>
  ids.flatMap((id) => {
    const found = findPerson(people, id);
    return found ? [toContact(found)] : [];
  });
