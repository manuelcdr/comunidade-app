import type { EventContact, Person } from "@/domain/types";
import { dayFrom } from "@/example/days";

export function examplePeople(now: Date): Person[] {
  /** Birthday some days from today, so the list always has someone. */
  const near = (year: number, offset: number) => `${year}-${dayFrom(now, offset).slice(5)}`;
  const person = (
    personId: string,
    name: string,
    initials: string,
    phone: string,
    role: string,
    birthday: string,
    extra: Partial<Person> = {},
  ): Person => ({
    personId,
    name,
    initials,
    phone,
    role,
    birthday,
    active: true,
    privacy: { birthday: true, whatsapp: true },
    ...extra,
  });
  return [
    person(
      "mariana",
      "Mariana Souza",
      "MS",
      "(11) 98840-1256",
      "Coral · Contralto",
      near(1984, 41),
    ),
    person(
      "lucia",
      "Lúcia Ferraz",
      "LF",
      "(11) 97422-8110",
      "Convivência · Anfitriã",
      near(1958, 0),
      {
        nickname: "Dona Lúcia",
        photo: "lucia",
      },
    ),
    person("sergio", "Sérgio Antunes", "SA", "(11) 98812-4477", "Coral · Regente", near(1971, 3)),
    person(
      "bia",
      "Beatriz Nogueira",
      "BN",
      "(11) 98155-3308",
      "Jovens · Liderança",
      near(2001, 12),
      {
        nickname: "Bia",
      },
    ),
    person("tiago", "Tiago Reis", "TR", "(11) 99774-5162", "Jovens · Liderança", near(1999, -2)),
    person(
      "rosa",
      "Rosa Campos",
      "RC",
      "(11) 98230-7745",
      "Acolhimento · Coordenação",
      near(1965, 26),
    ),
    person("paulo", "Paulo Mendes", "PM", "(11) 99103-6284", "Equipe da recepção", near(1978, 58)),
    person("aline", "Aline Costa", "AC", "(11) 98416-7032", "Jovens", near(1996, 7), {
      newcomer: true,
    }),
    person(
      "cida",
      "Aparecida Moreira",
      "AM",
      "(11) 99601-2233",
      "Coordenação da comunidade",
      near(1962, 19),
      {
        nickname: "Cida",
      },
    ),
    person("anselmo", "Anselmo Vidal", "AV", "(11) 98355-1902", "Oração", near(1950, 90), {
      privacy: { birthday: false, whatsapp: false },
    }),
    person("joana", "Joana Prates", "JP", "(11) 97310-4408", "Convivência", near(1989, 33)),
    person("nilo", "Nilo Bastos", "NB", "(11) 98127-6650", "Equipe da recepção", near(1974, 120)),
    person("helena", "Helena Matos", "HM", "(11) 99482-3017", "Oração", near(1981, 47), {
      privacy: { birthday: true, whatsapp: false },
    }),
    person(
      "davi",
      "Davi Lacerda",
      "DL",
      "(11) 98664-9025",
      "Participante há 2 semanas",
      near(1993, 21),
      {
        newcomer: true,
      },
    ),
  ];
}

/** Contact of someone of the example, with the part they play in that event. */
export const contact = (people: Person[], id: string, role?: string): EventContact => {
  const p = people.find((x) => x.personId === id)!;
  return {
    personId: id,
    name: p.name,
    role: role ?? p.role,
    phone: p.phone,
    ...(p.photo ? { photo: p.photo } : {}),
  };
};
