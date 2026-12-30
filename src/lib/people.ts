import type { EventContact, Person } from "@/data/community";

export const normalizeName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();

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

/** Finds by name, nickname or telephone. */
export function searchPeople<T extends Person>(people: T[], query: string): T[] {
  const term = normalizeName(query);
  const number = digits(query);
  return people.filter(
    (p) =>
      normalizeName(p.name).includes(term) ||
      normalizeName(p.nickname ?? "").includes(term) ||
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

export const whatsappUrl = (phone: string) => `https://wa.me/55${digits(phone)}`;

export const toContact = (p: Person): EventContact => ({
  personId: p.personId,
  name: p.name,
  role: p.role,
  phone: p.phone,
  ...(p.photo ? { photo: p.photo } : {}),
});

/** Snapshot of registered people as event contacts (no shared references). */
export const contactsOf = (people: Person[], ids: string[]): EventContact[] =>
  ids.flatMap((id) => {
    const found = people.find((p) => p.personId === id);
    return found ? [toContact(found)] : [];
  });
