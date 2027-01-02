import { describe, expect, test } from "vitest";
import {
  accept,
  eraseExpired,
  hasDates,
  matchesOf,
  moveTo,
  openTalks,
  removeTalk,
  requestStage,
  scheduleError,
  usesTalks,
  welcomeEvents,
} from "@/domain/entry";
import {
  groupOfWay,
  openWays,
  removeWay,
  saveWay,
  blankWay,
  wayIn,
  wayOf,
} from "@/domain/entry-ways";
import type { CommunityData, EntryRequest, EntryWay } from "@/domain/types";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const data = createExample(now);
const way = wayOf(data.entrySetup, "quero-conhecer")!;
const withWay = (id: string, patch: Partial<EntryWay>, from: CommunityData = data) => ({
  ...from,
  entrySetup: saveWay(from.entrySetup, { ...wayOf(from.entrySetup, id)!, ...patch }),
});
const request = (id: string, from: CommunityData = data) => from.requests.find((r) => r.id === id)!;
const choose = (patch: Partial<EntryRequest>) => ({
  ...data,
  requests: data.requests.map((r) => (r.id === "pedido-clara" ? { ...r, ...patch } : r)),
});

describe("o que a página pública oferece", () => {
  test("só encontros marcados para receber, com conversa antes deles", () => {
    expect(welcomeEvents(data, way, now).map((e) => e.id)).toEqual([
      "boas-vindas-1",
      "boas-vindas-2",
    ]);
    const first = welcomeEvents(data, way, now)[0]!;
    expect(openTalks(data, way, now, first).map((t) => t.id)).toEqual(["conversa-1", "conversa-2"]);
  });
  test("sem conversa a tempo, o encontro não aparece; sem nenhum, a página avisa", () => {
    const late = { ...data, talks: data.talks.filter((t) => t.id === "conversa-3") };
    expect(welcomeEvents(late, way, now).map((e) => e.id)).toEqual(["boas-vindas-2"]);
    expect(hasDates({ ...data, talks: [] }, way, now)).toBe(false);
    expect(hasDates({ ...data, talks: [] }, { ...way, talk: false }, now)).toBe(true);
    const simple = { ...way, talk: false, chooseEvent: false };
    expect(hasDates({ ...data, talks: [], events: [] }, simple, now)).toBe(true);
  });
  test("a última vaga pode acabar enquanto a pessoa preenche", () => {
    const choice = { eventId: "boas-vindas-1", talkId: "conversa-2" };
    expect(scheduleError(data, way, choice, now)).toBeNull();
    expect(scheduleError(choose({ talkId: "conversa-2" }), way, choice, now)).toBe("talk");
    expect(scheduleError(data, way, { ...choice, eventId: "outro" }, now)).toBe("event");
  });
  test("quem recebeu “agora não” devolve a vaga", () => {
    const full = choose({ talkId: "conversa-2" });
    const freed = choose({ talkId: "conversa-2", status: "declined" });
    expect(openTalks(full, way, now).map((t) => t.id)).not.toContain("conversa-2");
    expect(openTalks(freed, way, now).map((t) => t.id)).toContain("conversa-2");
  });
});

test("sem encontros na comunidade, a pessoa escolhe só a conversa", () => {
  const modules = { ...data.settings.modules, events: false };
  expect(wayIn(data.settings, way).chooseEvent).toBe(true);
  const only = wayIn({ modules }, way);
  expect(only.chooseEvent).toBe(false);
  const talk = openTalks(data, only, now)[0]!;
  expect(scheduleError(data, only, { talkId: talk.id }, now)).toBeNull();
});

test("cada forma de entrar liga e desliga sozinha, e o recurso desliga todas", () => {
  const open = (from: CommunityData) => openWays(from).map((w) => w.id);
  const one = withWay("quero-conhecer", { on: false });
  expect(open(data)).toEqual(["quero-conhecer", "ja-participo"]);
  expect(open(one)).toEqual(["ja-participo"]);
  const modules = { ...data.settings.modules, welcome: false };
  expect(open({ ...data, settings: { ...data.settings, modules } })).toEqual([]);
  // Quem já tinha conversa marcada continua à vista da equipe.
  expect(usesTalks(one)).toBe(true);
  expect(usesTalks({ ...one, requests: [] })).toBe(false);
});

describe("formas de entrar da comunidade", () => {
  const created = (name: string, from = data.entrySetup) =>
    saveWay(from, { ...blankWay(), name }).ways.at(-1)!;
  test("o endereço vem do nome, não repete e não muda quando o nome muda", () => {
    expect(created("Sou de outra cidade!").id).toBe("sou-de-outra-cidade");
    expect(created("Quero conhecer").id).toBe("quero-conhecer-2");
    expect(created("Nova").id).toBe("nova-2");
    expect(created("★").id).toBe("entrada");
    const renamed = withWay("ja-participo", { name: "Da casa" });
    expect(wayOf(renamed.entrySetup, "ja-participo")!.name).toBe("Da casa");
  });
  test("removida, some da configuração, mas os pedidos dela continuam", () => {
    const entrySetup = removeWay(data, "ja-participo");
    const after = { ...data, entrySetup };
    expect(openWays(after).map((w) => w.id)).toEqual(["quero-conhecer"]);
    expect(requestStage(request("pedido-teresa", after), after, now)).toBe("deciding");
    // Sem nenhum pedido, não sobra nada dela; com algum, o endereço não volta para outra.
    expect(removeWay({ ...data, requests: [] }, "ja-participo").ways).toHaveLength(1);
    expect(created("Já participo", entrySetup).id).toBe("ja-participo-2");
  });
  test("um horário pode ser só de uma forma de entrar", () => {
    const talks = data.talks.map((t) => (t.id === "conversa-1" ? { ...t, way: "outra" } : t));
    const offered = (id: string) =>
      openTalks({ ...data, talks }, { ...way, id }, now).map((t) => t.id);
    expect(offered("quero-conhecer")).toEqual(["conversa-2", "conversa-3"]);
    expect(offered("outra")).toEqual(["conversa-1", "conversa-2", "conversa-3"]);
  });
});

describe("situação do pedido", () => {
  test.each([
    ["pedido-clara", "scheduled"],
    ["pedido-ines", "deciding"],
    ["pedido-luis", "reschedule"],
    ["pedido-davi", "arriving"],
    ["pedido-helena", "member"],
    ["pedido-otavio", "declined"],
    ["pedido-teresa", "deciding"],
  ])("%s: %s", (id, stage) => {
    expect(requestStage(request(id), data, now)).toBe(stage);
  });
  test("cancelar a conversa pede nova data", () => {
    const after = { ...data, ...removeTalk(data, "conversa-1") };
    expect(requestStage(request("pedido-clara", after), after, now)).toBe("reschedule");
  });
});

describe("liberar e aprovar", () => {
  test("quem está chegando entra no grupo daquela forma e na lista do encontro", () => {
    const after = accept(data, "pedido-clara", {}, "rosa", now);
    const clara = after.people.at(-1)!;
    expect(clara).toMatchObject({
      name: "Clara Nunes",
      incomplete: true,
      privacy: { birthday: false, whatsapp: false },
    });
    expect(after.groups["novatos"]!.members).toContain(clara.personId);
    expect(after.groups["novatos"]!.joined![clara.personId]).toEqual(now);
    expect(requestStage(request("pedido-clara", after), after, now)).toBe("arriving");
    const event = after.events.find((e) => e.id === "boas-vindas-1")!;
    expect(event.confirmations.map((c) => c.personId)).toContain(clara.personId);
    expect(request("pedido-clara", after)).toMatchObject({ status: "accepted", decidedBy: "rosa" });
    expect(accept(after, "pedido-clara", {}, "rosa", now)).toBe(after);
  });
  test("quem já participa entra com o perfil que escolheu", () => {
    const after = accept(data, "pedido-teresa", {}, "cida", now);
    expect(after.people.at(-1)).toMatchObject({ name: "Teresa Lobo", birthday: "1970-04-18" });
    expect(after.groups).toBe(data.groups);
    expect(after.people.at(-1)!.incomplete).toBeFalsy();
  });
  test("o grupo é o da forma de entrar, se ainda recebe pessoas", () => {
    const enters = (from: CommunityData, id = "pedido-teresa") => {
      const after = accept(from, id, {}, "rosa", now);
      const person = after.people.at(-1)!.personId;
      return Object.values(after.groups)
        .filter((g) => g.members.includes(person))
        .map((g) => g.id);
    };
    expect(enters(data)).toEqual([]);
    expect(enters(withWay("ja-participo", { group: "jovens" }))).toEqual(["jovens"]);
    // Um grupo com acessos também pode ser escolhido: quem configura é avisado.
    expect(enters(withWay("ja-participo", { group: "recepcao" }))).toEqual(["recepcao"]);
    // Automático, arquivado ou que já não existe: a pessoa entra só na comunidade.
    for (const group of ["convivencia", "nenhum"])
      expect(enters(withWay("ja-participo", { group }))).toEqual([]);
    const archived = { ...data.groups, novatos: { ...data.groups["novatos"]!, archived: true } };
    expect(enters({ ...data, groups: archived }, "pedido-clara")).toEqual([]);
    expect(groupOfWay(data.groups, way)?.id).toBe("novatos");
  });
  test("quem já tinha cadastro continua só nos grupos que tem", () => {
    const after = accept(
      withWay("ja-participo", { group: "novatos" }),
      "pedido-nilo",
      { joinTo: "nilo" },
      "cida",
      now,
    );
    expect(after.groups["novatos"]!.members).not.toContain("nilo");
  });
  test("juntar não cria outro cadastro nem apaga o que já havia", () => {
    expect(matchesOf(data.people, request("pedido-nilo")).alike[0]?.personId).toBe("nilo");
    const after = accept(data, "pedido-nilo", { joinTo: "nilo" }, "cida", now);
    expect(after.people).toHaveLength(data.people.length);
    const before = data.people.find((p) => p.personId === "nilo")!;
    expect(after.people.find((p) => p.personId === "nilo")).toMatchObject({
      phone: "(11) 98127-0099",
      role: before.role,
      birthday: before.birthday,
    });
  });
  test("um telefone nunca fica em dois cadastros", () => {
    const same = choose({ phone: data.people[0]!.phone });
    expect(accept(same, "pedido-clara", {}, "rosa", now)).toBe(same);
  });
  test("passar para o outro formulário guarda as respostas", () => {
    const other = wayOf(data.entrySetup, "ja-participo")!;
    const moved = (to: EntryWay) =>
      moveTo(data, "pedido-clara", to).find((r) => r.id === "pedido-clara")!;
    const clara = moved(other);
    expect(clara).toMatchObject({ way: "ja-participo", talkId: undefined, eventId: undefined });
    // Se lá também há conversa, a que estava marcada vale.
    expect(moved({ ...other, talk: true }).talkId).toBe("conversa-1");
    expect(clara.answers).toEqual(request("pedido-clara").answers);
  });
});

test("passado o prazo, só respostas e anotações somem", () => {
  const setup = withWay("quero-conhecer", { keepDays: 90 }).entrySetup;
  const after = eraseExpired(data.requests, setup, now);
  const helena = after.find((r) => r.id === "pedido-helena")!;
  expect(helena).toMatchObject({ name: "Helena Matos", answers: [], notes: "", erased: true });
  for (const id of ["pedido-davi", "pedido-otavio", "pedido-clara"])
    expect(after.find((r) => r.id === id)).toEqual(request(id));
  expect(eraseExpired(data.requests, data.entrySetup, now)).toEqual(data.requests);
});
