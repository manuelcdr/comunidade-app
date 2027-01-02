import { fromSpParts } from "@/domain/dates";
import { wayOf } from "@/domain/entry-ways";
import type { Answer, CommunityData, EntryRequest, Talk } from "@/domain/types";
import { dayFrom } from "@/example/days";
import { ALREADY_HERE, exampleEntrySetup, FIRST_TIME } from "@/example/entry-setup";

/** People arriving in the example, in every situation the team may find. */
export function exampleEntries(
  now: Date,
): Pick<CommunityData, "entrySetup" | "talks" | "requests"> {
  const at = (offset: number, time: string) => fromSpParts(dayFrom(now, offset), time)!;
  const talk = (id: string, date: Date, leaderId: string, extra: Partial<Talk> = {}): Talk => ({
    id,
    date,
    leaderId,
    capacity: 6,
    place: "Por vídeo",
    closed: false,
    ...extra,
  });
  const answers = (how: string, before: string, care: string): Answer[] => [
    { label: "Como conheceu a comunidade?", text: how, reserved: false },
    { label: "Já participou de algo parecido?", text: before, reserved: false },
    {
      label: "Tem algum cuidado que devemos saber para receber você bem?",
      text: care,
      reserved: true,
    },
  ];
  const request = (
    r: Pick<EntryRequest, "id" | "name" | "phone" | "at" | "answers"> & Partial<EntryRequest>,
  ): EntryRequest => {
    const way = r.way ?? FIRST_TIME;
    return {
      way,
      whatsapp: true,
      agreed: wayOf(exampleEntrySetup, way)!.declaration,
      status: "waiting",
      notes: "",
      ...r,
    };
  };
  const registration = (since: string, groups: string): Answer[] => [
    { label: "Desde quando participa?", text: since, reserved: false },
    { label: "De quais grupos ou atividades participa?", text: groups, reserved: false },
  ];
  return {
    entrySetup: structuredClone(exampleEntrySetup),
    talks: [
      talk("conversa-ontem", at(-1, "19:30"), "rosa"),
      talk("conversa-1", at(5, "19:30"), "rosa"),
      talk("conversa-2", at(7, "19:00"), "joana", { capacity: 2 }),
      talk("conversa-3", at(18, "19:30"), "rosa"),
    ],
    requests: [
      request({
        id: "pedido-ines",
        name: "Inês Prado",
        phone: "(11) 98340-2217",
        at: at(-4, "10:20"),
        talkId: "conversa-ontem",
        eventId: "boas-vindas-1",
        answers: answers("Uma vizinha me convidou", "Não", "Não"),
      }),
      request({
        id: "pedido-clara",
        name: "Clara Nunes",
        phone: "(11) 97751-6038",
        at: at(-2, "21:05"),
        talkId: "conversa-1",
        eventId: "boas-vindas-1",
        answers: answers("Pelas redes sociais", "Sim", "Sim. Alergia a amendoim"),
        notes: "Vem com a irmã.",
        notesBy: "rosa",
        notesAt: at(-1, "20:40"),
      }),
      request({
        id: "pedido-joao",
        name: "João Teles",
        phone: "(11) 3862-4410",
        whatsapp: false,
        at: at(-1, "08:15"),
        talkId: "conversa-2",
        eventId: "boas-vindas-1",
        answers: answers("Pelo site", "Não", "Não"),
      }),
      request({
        id: "pedido-luis",
        name: "Luís Prates",
        phone: "(11) 99214-7703",
        at: at(-6, "17:40"),
        talkId: "conversa-ontem",
        missedTalk: true,
        eventId: "boas-vindas-1",
        answers: answers("Um amigo do trabalho", "Não", "Não"),
      }),
      request({
        id: "pedido-davi",
        name: "Davi Lacerda",
        phone: "(11) 98664-9025",
        at: at(-16, "09:30"),
        status: "accepted",
        personId: "davi",
        groupId: "novatos",
        decidedAt: at(-14, "20:30"),
        decidedBy: "rosa",
        answers: answers("Canta com o Sérgio", "Sim", "Não"),
      }),
      request({
        id: "pedido-helena",
        name: "Helena Matos",
        phone: "(11) 99482-3017",
        at: at(-210, "11:00"),
        status: "accepted",
        personId: "helena",
        decidedAt: at(-205, "20:30"),
        decidedBy: "rosa",
        answers: answers("Pela família", "Sim", "Não"),
      }),
      request({
        id: "pedido-otavio",
        name: "Otávio Brandão",
        phone: "(11) 98077-3391",
        at: at(-40, "15:10"),
        status: "declined",
        decidedAt: at(-33, "20:45"),
        decidedBy: "rosa",
        answers: answers("Pela internet", "Não", "Não"),
        notes: "Vai se mudar de cidade. Pediu para tentar no ano que vem.",
        notesBy: "rosa",
        notesAt: at(-33, "20:45"),
      }),
      request({
        id: "pedido-teresa",
        way: ALREADY_HERE,
        name: "Teresa Lobo",
        phone: "(11) 97608-1145",
        at: at(-1, "18:25"),
        profile: {
          birthday: "1970-04-18",
          privacy: { birthday: true, whatsapp: true },
        },
        answers: registration("2019", "Oração, toda semana"),
      }),
      request({
        id: "pedido-nilo",
        way: ALREADY_HERE,
        name: "Nilo Bastos",
        phone: "(11) 98127-0099",
        at: at(-2, "12:10"),
        profile: { privacy: { birthday: false, whatsapp: true } },
        answers: registration("Desde o começo", "Recepção"),
      }),
    ],
  };
}
