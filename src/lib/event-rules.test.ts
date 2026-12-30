import { describe, expect, test } from "vitest";
import { COMMUNITY, type CommunityEvent } from "@/data/community";
import { createSeed } from "@/data/seed";
import {
  audienceOptions,
  canDelete,
  confirmPresence,
  createContext,
  eventPermissions,
  headcount,
  includePerson,
  isPast,
  markLine,
  presenceState,
  removePerson,
  updateParticipation,
  withdraw,
} from "./event-rules";
import { amountDue, formatMoney, parseMoney, paymentTotals, tierOf } from "./money";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createSeed(now);
const everyone = seed.people.map((p) => p.personId);
const ctx = (viewer: string, groups = seed.groups) =>
  createContext({ groups, everyone, viewer, modules: seed.settings.modules, now });
const ev = (id: string): CommunityEvent => seed.events.find((e) => e.id === id)!;
const later = (e: CommunityEvent, minutes: number) => new Date(e.date.getTime() + minutes * 60_000);

describe("quem vê o encontro", () => {
  test("participante do grupo vê e pode confirmar", () => {
    const p = eventPermissions(ev("ensaio-coral"), ctx("lucia"));
    expect([p.visible, p.canParticipate]).toEqual([true, true]);
  });
  test("quem não é do grupo não vê", () => {
    expect(eventPermissions(ev("conversa-acolhimento"), ctx("lucia")).visible).toBe(false);
  });
  test("acesso para ver todos permite ver, mas não confirmar", () => {
    const p = eventPermissions(ev("conversa-acolhimento"), ctx("paulo"));
    expect([p.visible, p.canParticipate, p.canEdit]).toEqual([true, false, false]);
  });
  test("ao sair do grupo, continua vendo só o que já confirmou", () => {
    const coral = seed.groups["coral"]!;
    const groups = {
      ...seed.groups,
      coral: { ...coral, members: coral.members.filter((m) => m !== "lucia"), admins: ["sergio"] },
    };
    expect(eventPermissions(ev("ensaio-coral"), ctx("lucia", groups)).visible).toBe(true);
    const without = withdraw(ev("ensaio-coral"), "lucia", now);
    expect(eventPermissions(without, ctx("lucia", groups)).visible).toBe(false);
  });
  test("organizador vê o encontro, sem ganhar permissão de editar", () => {
    const event = {
      ...ev("conversa-acolhimento"),
      contacts: [{ personId: "lucia", name: "Lúcia", role: "", phone: "1" }],
    };
    const p = eventPermissions(event, ctx("lucia"));
    expect([p.visible, p.canEdit, p.canPresence]).toEqual([true, false, false]);
  });
});

describe("quem cria e edita", () => {
  test("administrador do grupo cria só para o próprio grupo", () => {
    expect(audienceOptions(ctx("mariana"))).toEqual(["coral"]);
    expect(eventPermissions(ev("ensaio-coral"), ctx("mariana")).canEdit).toBe(true);
    expect(eventPermissions(ev("noite-louvor"), ctx("mariana")).canEdit).toBe(false);
  });
  test("administração geral cria para todos", () => {
    expect(audienceOptions(ctx("cida"))).toContain(COMMUNITY);
  });
  test("participante não cria", () => {
    expect(audienceOptions(ctx("lucia"))).toEqual([]);
  });
});

describe("presença", () => {
  test("cancelado vence tudo e confirmado vence encerrado", () => {
    expect(presenceState(ev("caminhada-acolhida"), "joana", now)).toBe("canceled");
    expect(presenceState(ev("circulo-oracao"), "sergio", now)).toBe("confirmed");
    expect(presenceState(ev("circulo-oracao"), "mariana", now)).toBe("closed");
    expect(presenceState(ev("oficina-violao"), "mariana", now)).toBe("full");
  });
  test("a pessoa pode desistir até o início, nunca depois", () => {
    const e = ev("ensaio-coral");
    expect(headcount(withdraw(e, "mariana", later(e, -1)))).toBe(headcount(e) - 1);
    expect(withdraw(e, "mariana", later(e, 0))).toBe(e);
  });
  test("desistir depois do prazo deixa registro", () => {
    const next = withdraw(ev("circulo-oracao"), "sergio", now);
    expect(next.log).toHaveLength(1);
    expect(withdraw(ev("ensaio-coral"), "mariana", now).log).toHaveLength(0);
  });
  test("convidados ocupam lugar e respeitam a capacidade", () => {
    const e = { ...ev("oficina-pao"), capacity: 5 };
    const guest = (id: string) => ({ id, name: id });
    expect(headcount(e)).toBe(4);
    expect(confirmPresence(e, "mariana", now, { guests: [guest("a")] })).toBe(e);
    const joined = confirmPresence(e, "mariana", now);
    expect(headcount(joined)).toBe(5);
    expect(updateParticipation(joined, "mariana", now, { guests: [guest("a")] })).toBe(joined);
    const fewer = updateParticipation(joined, "joana", now, { guests: [] });
    expect(headcount(fewer)).toBe(4);
  });
  test("quem tem acesso muda a presença depois do início e fica registrado", () => {
    const e = ev("ensaio-coral");
    const after = later(e, 30);
    const included = includePerson(e, "rosa", "Rosa", "paulo", after);
    expect(included.confirmations.find((c) => c.personId === "rosa")?.attended).toBe(true);
    const removed = removePerson(included, "lucia", "Lúcia", "paulo", after);
    expect(removed.log.map((l) => [l.by, l.text])).toEqual([
      ["paulo", "incluiu Rosa"],
      ["paulo", "retirou Lúcia"],
    ]);
  });
  test("só dá para excluir encontro sem ninguém confirmado", () => {
    expect(canDelete(ev("ensaio-coral"))).toBe(false);
    expect(canDelete({ ...ev("ensaio-coral"), confirmations: [] })).toBe(true);
  });
  test("o encontro só vira passado no dia seguinte", () => {
    const e = ev("cafe-comunidade");
    expect(isPast(e, now)).toBe(false);
    expect(isPast(e, new Date("2026-10-06T00:01:00-03:00"))).toBe(true);
  });
});

describe("o que cada um enxerga dos confirmados", () => {
  test("nomes dos novatos só com o acesso", () => {
    const e = ev("cafe-comunidade");
    expect(eventPermissions(e, ctx("lucia")).seeNewcomers).toBe(false);
    expect(eventPermissions(e, ctx("rosa")).seeNewcomers).toBe(true);
    expect(eventPermissions(e, ctx("cida")).seeNewcomers).toBe(true);
  });
  test("quem cuida da presença vê a lista mesmo quando ela é reservada", () => {
    const e = ev("circulo-oracao");
    expect(eventPermissions(e, ctx("mariana")).showConfirmed).toBe("count");
    expect(eventPermissions(e, ctx("paulo")).showConfirmed).toBe("list");
  });
  test("recurso desligado na comunidade desliga no encontro", () => {
    const off = createContext({
      groups: seed.groups,
      everyone,
      viewer: "cida",
      modules: { ...seed.settings.modules, payments: false, guests: false },
      now,
    });
    const p = eventPermissions(ev("almoco-comunidade"), off);
    expect([p.controls.guests, p.canPayment]).toEqual([false, false]);
  });
});

describe("valores", () => {
  const e = ev("almoco-comunidade");
  test("soma a pessoa e os convidados pela faixa de cada um", () => {
    const sergio = e.confirmations.find((c) => c.personId === "sergio")!;
    expect(amountDue(e, sergio)).toBe(25 + 30 + 12);
  });
  test("faixa removida passa para a primeira, sem ninguém sem valor", () => {
    expect(tierOf(e, "inexistente")?.id).toBe("adulto");
  });
  test("previsto e recebido acompanham as marcações", () => {
    const before = paymentTotals(e);
    const after = paymentTotals(markLine(e, "sergio", "g-almoco-2", { paid: true }));
    expect(after.received - before.received).toBe(12);
    expect(after.expected).toBe(before.expected);
  });
  test("lê valores escritos de vários jeitos", () => {
    expect(["25", "25,50", "R$ 1.250,00", "12.5", "1.250", ""].map(parseMoney)).toEqual([
      25,
      25.5,
      1250,
      12.5,
      1250,
      null,
    ]);
    expect(formatMoney(25)).toBe("R$ 25");
    expect(formatMoney(25.5)).toBe("R$ 25,50");
  });
});
