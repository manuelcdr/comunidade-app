import { describe, expect, test } from "vitest";
import {
  accept,
  acceptsWelcome,
  eraseExpired,
  isWayOpen,
  matchesOf,
  moveTo,
  openTalks,
  removeTalk,
  requestStage,
  scheduleError,
  usesTalks,
  welcomeEvents,
  welcomeIn,
} from "@/domain/entry";
import type { CommunityData, EntryRequest } from "@/domain/types";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const data = createExample(now);
const config = data.entrySetup.welcome;
const request = (id: string, from: CommunityData = data) => from.requests.find((r) => r.id === id)!;
const choose = (patch: Partial<EntryRequest>) => ({
  ...data,
  requests: data.requests.map((r) => (r.id === "pedido-clara" ? { ...r, ...patch } : r)),
});

describe("o que a página pública oferece", () => {
  test("só encontros marcados para receber, com conversa antes deles", () => {
    expect(welcomeEvents(data, config, now).map((e) => e.id)).toEqual([
      "boas-vindas-1",
      "boas-vindas-2",
    ]);
    const first = welcomeEvents(data, config, now)[0]!;
    expect(openTalks(data, now, first).map((t) => t.id)).toEqual(["conversa-1", "conversa-2"]);
  });
  test("sem conversa a tempo, o encontro não aparece; sem nenhum, a página avisa", () => {
    const late = { ...data, talks: data.talks.filter((t) => t.id === "conversa-3") };
    expect(welcomeEvents(late, config, now).map((e) => e.id)).toEqual(["boas-vindas-2"]);
    expect(acceptsWelcome({ ...data, talks: [] }, config, now)).toBe(false);
    expect(acceptsWelcome({ ...data, talks: [] }, { ...config, talk: false }, now)).toBe(true);
    const simple = { ...config, talk: false, chooseEvent: false };
    expect(acceptsWelcome({ ...data, talks: [], events: [] }, simple, now)).toBe(true);
  });
  test("a última vaga pode acabar enquanto a pessoa preenche", () => {
    const choice = { eventId: "boas-vindas-1", talkId: "conversa-2" };
    expect(scheduleError(data, config, choice, now)).toBeNull();
    expect(scheduleError(choose({ talkId: "conversa-2" }), config, choice, now)).toBe("talk");
    expect(scheduleError(data, config, { ...choice, eventId: "outro" }, now)).toBe("event");
  });
  test("quem recebeu “agora não” devolve a vaga", () => {
    const full = choose({ talkId: "conversa-2" });
    const freed = choose({ talkId: "conversa-2", status: "declined" });
    expect(openTalks(full, now).map((t) => t.id)).not.toContain("conversa-2");
    expect(openTalks(freed, now).map((t) => t.id)).toContain("conversa-2");
  });
});

test("sem encontros na comunidade, a pessoa escolhe só a conversa", () => {
  const modules = { ...data.settings.modules, events: false };
  expect(welcomeIn(data.settings, config).chooseEvent).toBe(true);
  const only = welcomeIn({ modules }, config);
  expect(only.chooseEvent).toBe(false);
  const talk = openTalks(data, now)[0]!;
  expect(scheduleError(data, only, { talkId: talk.id }, now)).toBeNull();
});

test("cada forma de entrar liga e desliga sozinha, e o recurso desliga as duas", () => {
  const setup = { ...data.entrySetup, welcome: { ...config, on: false } };
  const one = { ...data, entrySetup: setup };
  expect([isWayOpen(one, "welcome"), isWayOpen(one, "registration")]).toEqual([false, true]);
  const modules = { ...data.settings.modules, welcome: false };
  const off = { ...data, settings: { ...data.settings, modules } };
  expect([isWayOpen(off, "welcome"), isWayOpen(off, "registration")]).toEqual([false, false]);
  // Quem já tinha conversa marcada continua à vista da equipe.
  expect(usesTalks(one)).toBe(true);
  expect(usesTalks({ ...one, requests: [] })).toBe(false);
});

describe("situação do pedido", () => {
  test.each([
    ["pedido-clara", "scheduled"],
    ["pedido-ines", "deciding"],
    ["pedido-luis", "reschedule"],
    ["pedido-davi", "newcomer"],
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
  test("quem está chegando entra como recém-chegado e na lista do encontro", () => {
    const after = accept(data, "pedido-clara", {}, "rosa", now);
    const clara = after.people.at(-1)!;
    expect(clara).toMatchObject({
      name: "Clara Nunes",
      newcomer: true,
      incomplete: true,
      privacy: { birthday: false, whatsapp: false },
    });
    expect(after.groups).toBe(data.groups);
    const event = after.events.find((e) => e.id === "boas-vindas-1")!;
    expect(event.confirmations.map((c) => c.personId)).toContain(clara.personId);
    expect(request("pedido-clara", after)).toMatchObject({ status: "accepted", decidedBy: "rosa" });
    expect(accept(after, "pedido-clara", {}, "rosa", now)).toBe(after);
  });
  test("quem já participa entra com o perfil que escolheu", () => {
    const after = accept(data, "pedido-teresa", {}, "cida", now);
    expect(after.people.at(-1)).toMatchObject({ name: "Teresa Lobo", birthday: "1970-04-18" });
    expect(after.people.at(-1)!.newcomer).toBeFalsy();
    expect(after.people.at(-1)!.incomplete).toBeFalsy();
  });
  test("cada forma de entrar diz se a pessoa começa como recém-chegada", () => {
    const welcome = { ...config, newcomer: false };
    const registration = { ...data.entrySetup.registration, newcomer: true };
    const swapped = { ...data, entrySetup: { ...data.entrySetup, welcome, registration } };
    const enters = (id: string, from: CommunityData = swapped) =>
      accept(from, id, {}, "rosa", now).people.at(-1)!;
    expect(enters("pedido-clara").newcomer).toBeFalsy();
    expect(enters("pedido-clara").incomplete).toBe(true);
    expect(enters("pedido-teresa")).toMatchObject({ newcomer: true, newcomerSince: now });
    // Sem diferenciar quem chega, ninguém fica marcado.
    const modules = { ...data.settings.modules, newcomers: false };
    const plain = { ...swapped, settings: { ...data.settings, modules } };
    expect(enters("pedido-teresa", plain).newcomer).toBeFalsy();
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
    const moved = moveTo(data.requests, "pedido-clara", "registration");
    const clara = moved.find((r) => r.id === "pedido-clara")!;
    expect(clara).toMatchObject({ kind: "registration", talkId: undefined });
    expect(clara.answers).toEqual(request("pedido-clara").answers);
  });
});

test("passado o prazo, só respostas e anotações somem", () => {
  const setup = { ...data.entrySetup, welcome: { ...config, keepDays: 90 } };
  const after = eraseExpired(data.requests, setup, now);
  const helena = after.find((r) => r.id === "pedido-helena")!;
  expect(helena).toMatchObject({ name: "Helena Matos", answers: [], notes: "", erased: true });
  for (const id of ["pedido-davi", "pedido-otavio", "pedido-clara"])
    expect(after.find((r) => r.id === id)).toEqual(request(id));
  expect(eraseExpired(data.requests, data.entrySetup, now)).toEqual(data.requests);
});
