import type { EventContact } from "@/data/community";

export interface RegisteredPerson extends EventContact {
  personId: string;
  initials: string;
}

/** Fictional directory, independent of event editing permissions. */
export const registeredPeople: RegisteredPerson[] = [
  {
    personId: "mariana",
    name: "Mariana Souza",
    initials: "MS",
    role: "Convivência · Membro",
    phone: "(11) 98840-1256",
  },
  {
    personId: "lucia",
    name: "Lúcia Ferraz",
    initials: "LF",
    role: "Convivência · Anfitriã",
    phone: "(11) 97422-8110",
    photo: "lucia",
  },
  {
    personId: "sergio",
    name: "Sérgio Antunes",
    initials: "SA",
    role: "Coral · Regente",
    phone: "(11) 98812-4477",
  },
  {
    personId: "bia",
    name: "Beatriz Nogueira",
    initials: "BN",
    role: "Jovens · Liderança",
    phone: "(11) 98155-3308",
  },
  {
    personId: "tiago",
    name: "Tiago Reis",
    initials: "TR",
    role: "Jovens · Liderança",
    phone: "(11) 99774-5162",
  },
  {
    personId: "rosa",
    name: "Rosa Campos",
    initials: "RC",
    role: "Acolhimento · Coordenação",
    phone: "(11) 98230-7745",
  },
  {
    personId: "paulo",
    name: "Paulo Mendes",
    initials: "PM",
    role: "Acolhimento · Membro",
    phone: "(11) 99103-6284",
  },
  {
    personId: "aline",
    name: "Aline Costa",
    initials: "AC",
    role: "Jovens · Membro",
    phone: "(11) 98416-7032",
  },
  {
    personId: "cida",
    name: "Cida Moreira",
    initials: "CM",
    role: "Comunidade · Coordenação",
    phone: "(11) 99601-2233",
  },
  {
    personId: "anselmo",
    name: "Pe. Anselmo",
    initials: "PA",
    role: "Oração · Acompanhamento",
    phone: "(11) 3355-1902",
  },
];
// One identity per telephone, including aliases in existing event contacts.
export const peopleDirectory = registeredPeople.filter(
  (person, index, all) => all.findIndex((other) => other.phone === person.phone) === index,
);

export const normalizeName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
export const personKey = (person: EventContact) => person.phone.replace(/\D/g, "");

/** Snapshot of directory people as event contacts (no shared references). */
export function contactsOf(ids: string[]): EventContact[] {
  return peopleDirectory
    .filter((person) => ids.includes(person.personId))
    .map(({ initials: _initials, ...person }) => ({ ...person }));
}
