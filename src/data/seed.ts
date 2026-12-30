import {
  COMMUNITY,
  defaultControls,
  type CommunityEvent,
  type CommunitySettings,
  type Confirmation,
  type EventContact,
  type EventControls,
  type Person,
} from "@/data/community";
import type { EventTemplate } from "@/lib/event-templates";
import type { GroupMap, GroupState } from "@/lib/group-rules";
import { fromSpParts, spParts } from "@/lib/sp-date";

/** Everything the prototype keeps. Fictional data only: this repository is public. */
export interface AppData {
  people: Person[];
  groups: GroupMap;
  events: CommunityEvent[];
  templates: EventTemplate[];
  settings: CommunitySettings;
}

export const seedSettings: CommunitySettings = {
  name: "Comunidade Vila Serena",
  tagline: "Jardim das Acácias",
  theme: "terracota",
  term: "encontro",
  modules: { birthdays: true, links: true, guests: true, payments: true, newcomers: true },
  links: [
    {
      id: "pix",
      title: "Pix para contribuições",
      kind: "copy",
      value: "contribuicoes@vilaserena.example",
      symbol: { kind: "icon", name: "piggy-bank" },
    },
    {
      id: "apostila",
      title: "Apostila de cantos",
      kind: "link",
      value: "https://example.com/apostila",
      symbol: { kind: "icon", name: "music-notes" },
    },
    {
      id: "fotos",
      title: "Fotos dos encontros",
      kind: "link",
      value: "https://example.com/fotos",
      symbol: { kind: "icon", name: "heart" },
    },
  ],
};

const DAY = 86_400_000;
const dayOf = (now: Date, offset: number) => spParts(new Date(now.getTime() + offset * DAY)).date;

function seedPeople(now: Date): Person[] {
  /** Birthday some days from today, so the list always has someone. */
  const near = (year: number, offset: number) => `${year}-${dayOf(now, offset).slice(5)}`;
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

const group = (
  g: Pick<GroupState, "id" | "name" | "description" | "icon" | "color"> & Partial<GroupState>,
): GroupState => ({
  visibility: "public",
  mode: "open",
  sources: [],
  members: [],
  admins: [],
  responsibles: [],
  grants: { assignAdmins: false, editAccess: true },
  accesses: [],
  controls: defaultControls,
  ...g,
});

function seedGroups(): GroupMap {
  const list = [
    group({
      id: COMMUNITY,
      name: "Toda a comunidade",
      description: "Encontros e informações para todos.",
      icon: { kind: "icon", name: "users" },
      color: "primary",
      whatsapp: "https://chat.whatsapp.com/VilaSerenaTodos01",
      mode: "all",
      admins: ["cida"],
      responsibles: ["cida", "rosa"],
      controls: { ...defaultControls, attendance: true },
    }),
    group({
      id: "coral",
      name: "Coral",
      description: "Vozes que se encontram para ensaiar e cantar juntas.",
      icon: { kind: "icon", name: "music-notes" },
      color: "coral",
      whatsapp: "https://chat.whatsapp.com/CoralVilaSerena22",
      members: ["mariana", "lucia", "sergio", "cida", "helena", "davi"],
      admins: ["mariana", "sergio"],
      responsibles: ["sergio", "mariana"],
      controls: { ...defaultControls, attendance: true },
    }),
    group({
      id: "convivencia",
      name: "Convivência",
      description: "Conversas, oficinas e refeições para estar perto.",
      icon: { kind: "icon", name: "fork-knife" },
      color: "convivencia",
      mode: "groups",
      sources: ["coral", "oracao"],
      admins: ["cida"],
      responsibles: ["lucia", "cida"],
      controls: { ...defaultControls, guests: true, guestLimit: 2 },
    }),
    group({
      id: "oracao",
      name: "Oração",
      description: "Momentos de fé, escuta e oração em comunidade.",
      icon: { kind: "icon", name: "book-open" },
      color: "oracao",
      mode: "managed",
      members: ["mariana", "sergio", "rosa", "anselmo", "helena", "joana"],
      admins: ["cida"],
      responsibles: ["anselmo"],
      controls: { ...defaultControls, showConfirmed: "count" },
    }),
    group({
      id: "jovens",
      name: "Jovens",
      description: "Música, amizade e encontros para compartilhar a vida.",
      icon: { kind: "icon", name: "fire" },
      color: "jovens",
      whatsapp: "https://chat.whatsapp.com/JovensVilaSerena3",
      members: ["bia", "tiago", "aline", "davi"],
      admins: ["bia"],
      responsibles: ["bia", "tiago"],
    }),
    group({
      id: "acolhimento",
      name: "Acolhimento",
      description: "Boas-vindas e cuidado com quem chega à comunidade.",
      icon: { kind: "icon", name: "heart" },
      color: "acolhimento",
      visibility: "private",
      mode: "managed",
      members: ["rosa", "joana"],
      admins: ["rosa"],
      responsibles: ["rosa"],
      accesses: ["see_newcomers"],
    }),
    group({
      id: "recepcao",
      name: "Equipe da recepção",
      description: "Recebe as pessoas, faz a chamada e cuida do caixa dos encontros.",
      icon: { kind: "icon", name: "handshake" },
      color: "oracao",
      visibility: "private",
      mode: "managed",
      members: ["paulo", "nilo"],
      admins: ["cida"],
      responsibles: ["paulo"],
      accesses: ["manage_attendance", "manage_payments"],
    }),
  ];
  return Object.fromEntries(list.map((g) => [g.id, g]));
}

const contact = (people: Person[], id: string, role?: string): EventContact => {
  const p = people.find((x) => x.personId === id)!;
  return {
    personId: id,
    name: p.name,
    role: role ?? p.role,
    phone: p.phone,
    ...(p.photo ? { photo: p.photo } : {}),
  };
};

function seedEvents(now: Date, people: Person[]): CommunityEvent[] {
  const at = (offset: number, time: string) => fromSpParts(dayOf(now, offset), time)!;
  const come = (ids: string[], extra: Partial<Confirmation> = {}): Confirmation[] =>
    ids.map((personId) => ({ personId, guests: [], ...extra }));
  const controls = (c: Partial<EventControls> = {}): EventControls => ({
    ...defaultControls,
    ...c,
  });
  const event = (
    e: Pick<CommunityEvent, "id" | "title" | "date" | "location" | "audience"> &
      Partial<CommunityEvent>,
  ): CommunityEvent => ({
    contribution: { kind: "gratuito" },
    status: "active",
    confirmations: [],
    controls: controls(),
    guidance: [],
    contacts: [],
    confirmationsOpen: true,
    log: [],
    ...e,
  });

  // Always one event under way, so attendance can be tried at any moment.
  const hourAgo = new Date(now.getTime() - 3_600_000);
  const started =
    spParts(hourAgo).date === spParts(now).date
      ? at(0, `${spParts(hourAgo).time.slice(0, 3)}00`)
      : at(0, "00:00");

  return [
    event({
      id: "cafe-comunidade",
      title: "Café da Comunidade",
      date: started,
      location: "Salão da Comunidade",
      audience: [COMMUNITY],
      contribution: { kind: "voluntario" },
      symbol: { kind: "icon", name: "coffee" },
      controls: controls({ attendance: true, guests: true }),
      confirmations: [
        ...come(["cida", "lucia", "mariana", "paulo", "joana", "davi"]),
        {
          personId: "sergio",
          guests: [{ id: "g-cafe-1", name: "Marta" }],
        },
      ],
      guidance: ["Quem puder, traga uma fruta ou um bolo para dividir."],
      contacts: [contact(people, "cida")],
    }),
    event({
      id: "ensaio-coral",
      title: "Ensaio do Coral",
      date: at(1, "19:30"),
      location: "Salão da Comunidade",
      audience: ["coral"],
      capacity: 12,
      controls: controls({ attendance: true }),
      confirmations: come(["mariana", "lucia", "sergio", "davi"]),
      guidance: [
        "Separe 15 minutos em casa para revisar o repertório novo.",
        "A apostila do semestre fica na mesa de entrada.",
        "Chegue 10 minutos antes para afinarmos juntos.",
      ],
      contacts: [contact(people, "sergio", "Regente"), contact(people, "cida", "Coordenação")],
    }),
    event({
      id: "oficina-pao",
      title: "Oficina de Pão & Conversa",
      date: at(2, "15:00"),
      location: "Casa da Dona Lúcia — Rua das Acácias, 120",
      audience: ["convivencia"],
      contribution: { kind: "voluntario" },
      capacity: 8,
      cover: "bread",
      controls: controls({ guests: true, guestLimit: 2 }),
      confirmations: [
        ...come(["lucia", "helena"]),
        { personId: "joana", guests: [{ id: "g-pao-1", name: "Caio" }] },
      ],
      guidance: [
        "Não precisa saber assar — a ideia é aprender juntos.",
        "Traga uma vasilha para levar a massa para casa.",
        "Crianças são bem-vindas, com acompanhamento.",
      ],
      contacts: [contact(people, "lucia", "Anfitriã")],
    }),
    event({
      id: "circulo-oracao",
      title: "Círculo de Oração",
      date: at(3, "19:30"),
      location: "Capela",
      audience: ["oracao"],
      deadline: at(-1, "18:00"),
      controls: controls({ showConfirmed: "count" }),
      confirmations: come(["sergio", "rosa", "anselmo"]),
      guidance: ["Entrada silenciosa a partir das 19h15, para não interromper a oração inicial."],
      contacts: [contact(people, "anselmo", "Acompanhamento")],
    }),
    event({
      id: "noite-louvor",
      title: "Noite de Louvor",
      date: at(4, "19:00"),
      location: "Salão da Comunidade",
      audience: ["jovens", "coral"],
      contribution: { kind: "voluntario" },
      cover: "music",
      confirmations: come(["bia", "tiago", "aline"]),
      guidance: [
        "Traga um lanche para dividir no fim da noite.",
        "Quem toca algum instrumento, chegue às 18h para o teste de som.",
      ],
      contacts: [contact(people, "bia"), contact(people, "tiago")],
    }),
    event({
      id: "oficina-violao",
      title: "Oficina de Violão",
      date: at(5, "10:00"),
      location: "Sala 2",
      audience: ["coral", "jovens"],
      capacity: 4,
      symbol: { kind: "icon", name: "guitar" },
      confirmations: come(["sergio", "tiago", "davi", "helena"]),
      guidance: ["Traga o seu violão, se tiver."],
      contacts: [contact(people, "tiago", "Instrutor")],
    }),
    event({
      id: "almoco-comunidade",
      title: "Almoço da Comunidade",
      date: at(6, "12:00"),
      location: "Quadra coberta",
      audience: [COMMUNITY],
      contribution: {
        kind: "valor",
        tiers: [
          { id: "adulto", label: "Adulto", amount: 25 },
          { id: "crianca", label: "Criança até 10 anos", amount: 12 },
          { id: "convidado", label: "Convidado", amount: 30 },
        ],
      },
      capacity: 60,
      deadline: at(5, "20:00"),
      symbol: { kind: "icon", name: "fork-knife" },
      controls: controls({ attendance: true, payment: true, guests: true, guestLimit: 4 }),
      confirmations: [
        { personId: "lucia", tierId: "adulto", paid: true, guests: [] },
        {
          personId: "sergio",
          tierId: "adulto",
          paid: true,
          guests: [
            { id: "g-almoco-1", name: "Marta", tierId: "convidado", paid: true },
            { id: "g-almoco-2", name: "Theo", tierId: "crianca" },
          ],
        },
        { personId: "bia", tierId: "adulto", guests: [] },
        { personId: "rosa", tierId: "adulto", paid: true, guests: [] },
        { personId: "aline", tierId: "adulto", guests: [] },
      ],
      guidance: ["Cada família leva seu refrigerante ou suco; a comida fica por conta da equipe."],
      contacts: [contact(people, "cida")],
    }),
    event({
      id: "conversa-acolhimento",
      title: "Conversa da Equipe de Acolhimento",
      date: at(8, "20:00"),
      location: "Sala 1",
      audience: ["acolhimento"],
      confirmations: come(["rosa"]),
      contacts: [contact(people, "rosa")],
    }),
    event({
      id: "caminhada-acolhida",
      title: "Caminhada de Boas-Vindas",
      date: at(10, "08:00"),
      location: "Portão principal do Parque Central",
      audience: [COMMUNITY],
      contribution: { kind: "voluntario" },
      status: "canceled",
      cancelReason: "Previsão de chuva forte. Vamos marcar uma nova data.",
      symbol: { kind: "icon", name: "tree" },
      confirmations: come(["joana", "davi"]),
      guidance: ["Passeio leve de uma hora para conhecer as famílias que chegaram este ano."],
      contacts: [contact(people, "rosa")],
    }),
    event({
      id: "ensaio-passado",
      title: "Ensaio do Coral",
      date: at(-6, "19:30"),
      location: "Salão da Comunidade",
      audience: ["coral"],
      controls: controls({ attendance: true }),
      confirmations: [
        ...come(["mariana", "sergio", "helena"], { attended: true }),
        ...come(["lucia"]),
      ],
      contacts: [contact(people, "sergio", "Regente")],
    }),
    event({
      id: "bazar-solidario",
      title: "Bazar Solidário",
      date: at(-13, "09:00"),
      location: "Quadra coberta",
      audience: [COMMUNITY],
      contribution: { kind: "voluntario" },
      symbol: { kind: "icon", name: "gift" },
      confirmations: come(["cida", "lucia", "joana", "nilo", "paulo", "mariana"]),
      contacts: [contact(people, "cida")],
    }),
  ];
}

const seedTemplates = (people: Person[]): EventTemplate[] => [
  {
    id: "modelo-ensaio",
    title: "Ensaio do Coral",
    symbol: { kind: "icon", name: "music-notes" },
    color: "coral",
    location: "Salão da Comunidade",
    time: "19:30",
    contribution: { kind: "gratuito" },
    guidance: ["Traga sua pasta de partituras."],
    confirmationsOpen: true,
    organizers: [contact(people, "sergio", "Regente")],
    audience: ["coral"],
    controls: { ...defaultControls, attendance: true },
  },
  {
    id: "modelo-oficina",
    title: "Oficina de Pão Caseiro",
    cover: "bread",
    symbol: { kind: "icon", name: "fork-knife" },
    color: "convivencia",
    location: "Cozinha comunitária",
    time: "15:00",
    contribution: {
      kind: "valor",
      tiers: [
        { id: "adulto", label: "Adulto", amount: 15 },
        { id: "crianca", label: "Criança", amount: 8 },
      ],
    },
    guidance: ["Use roupas confortáveis.", "Traga um pote com tampa."],
    capacity: 12,
    confirmationsOpen: true,
    organizers: [],
    audience: [COMMUNITY],
    controls: { ...defaultControls, payment: true, guests: true },
  },
];

/** Builds the whole example around `now`: dates are always relative to today. */
export function createSeed(now: Date): AppData {
  const people = seedPeople(now);
  return {
    people,
    groups: seedGroups(),
    events: seedEvents(now, people),
    templates: seedTemplates(people),
    settings: structuredClone(seedSettings),
  };
}

export const seedEventIds = new Set(
  seedEvents(new Date("2026-01-15T15:00:00Z"), seedPeople(new Date("2026-01-15T15:00:00Z"))).map(
    (e) => e.id,
  ),
);
