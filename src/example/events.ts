import { dayOf, fromSpParts, spParts } from "@/domain/dates";
import { defaultControls } from "@/domain/events";
import {
  COMMUNITY,
  type CommunityEvent,
  type Confirmation,
  type EventControls,
  type Person,
} from "@/domain/types";
import { dayFrom } from "@/example/days";
import { contact } from "@/example/people";

export function exampleEvents(now: Date, people: Person[]): CommunityEvent[] {
  const at = (offset: number, time: string) => fromSpParts(dayFrom(now, offset), time)!;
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
    dayOf(hourAgo) === dayOf(now)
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
      controls: controls({ attendance: true, payment: true, guests: true }),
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
        { personId: "lucia", tierId: "adulto", payment: { amount: 40 }, guests: [] },
        {
          personId: "sergio",
          tierId: "adulto",
          payment: { amount: 55 },
          guests: [
            { id: "g-almoco-1", name: "Marta", tierId: "convidado" },
            { id: "g-almoco-2", name: "Theo", tierId: "crianca" },
          ],
        },
        { personId: "bia", tierId: "adulto", note: "Chega depois das 13h", guests: [] },
        { personId: "rosa", tierId: "adulto", payment: { amount: 25 }, guests: [] },
        {
          personId: "aline",
          tierId: "adulto",
          payment: { amount: 15, waived: 10 },
          note: "Vai ajudar na cozinha",
          guests: [],
        },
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
      id: "boas-vindas-1",
      title: "Tarde de Boas-Vindas",
      date: at(9, "15:00"),
      location: "Salão da Comunidade",
      audience: [COMMUNITY],
      welcome: true,
      symbol: { kind: "icon", name: "handshake" },
      controls: controls({ attendance: true }),
      confirmations: come(["rosa", "joana"]),
      guidance: ["Um encontro mais tranquilo, para conhecer quem está chegando."],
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
      id: "boas-vindas-2",
      title: "Tarde de Boas-Vindas",
      date: at(23, "15:00"),
      location: "Salão da Comunidade",
      audience: [COMMUNITY],
      welcome: true,
      symbol: { kind: "icon", name: "handshake" },
      controls: controls({ attendance: true }),
      confirmations: come(["rosa"]),
      guidance: ["Um encontro mais tranquilo, para conhecer quem está chegando."],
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
