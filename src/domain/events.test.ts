import { describe, expect, test } from "vitest";
import {
  canDelete,
  confirmPresence,
  headcount,
  includePerson,
  isPast,
  presenceState,
  removePerson,
  updateParticipation,
  withdraw,
  markPresence,
  undoWithdraw,
  applyForm,
  callIsOpen,
  cancelEvent,
  reactivateEvent,
} from "@/domain/events";
import { amountDue, formatMoney, parseMoney, tierOf } from "@/domain/money";
import { audienceOptions, createContext, eventPermissions } from "@/domain/permissions";
import { COMMUNITY, type CommunityEvent } from "@/domain/types";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createExample(now);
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
  test("com os encontros desligados, ninguém vê nem muda nenhum, nem a administração geral", () => {
    const off = createContext({
      groups: seed.groups,
      everyone,
      viewer: "cida",
      modules: { ...seed.settings.modules, events: false },
      now,
    });
    const p = eventPermissions(ev("almoco-comunidade"), off);
    expect([p.visible, p.canEdit, p.canPresence, p.canPayment]).toEqual(Array(4).fill(false));
    expect(audienceOptions(off)).toEqual([]);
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

describe("lista de presença", () => {
  const event = ev("ensaio-coral");
  const line = { person: "lucia", name: "Lúcia" };
  test("o registro de presença abre no dia do encontro, antes da hora, e não fecha mais", () => {
    const at = (text: string) => callIsOpen(event, new Date(text));
    expect(event.date.toISOString().slice(0, 10)).toBe("2026-10-06");
    expect([at("2026-10-05T23:00:00-03:00"), at("2026-10-06T07:00:00-03:00")]).toEqual([
      false,
      true,
    ]);
    expect(at("2026-12-01T07:00:00-03:00")).toBe(true);
  });
  test("marcar no dia não deixa registro; mudar depois do dia deixa", () => {
    const sameDay = markPresence(event, line, true, "cida", later(event, 30));
    expect(sameDay.log).toEqual(event.log);
    const nextDay = markPresence(event, line, true, "cida", later(event, 60 * 24));
    expect(nextDay.log).toHaveLength(event.log.length + 1);
    expect(nextDay.log.at(-1)?.by).toBe("cida");
  });
  test("desfazer a desistência devolve a presença como era, sem deixar rastro", () => {
    const late = { ...event, deadline: new Date("2026-10-05T12:00:00-03:00") };
    const gone = withdraw(late, "lucia", now);
    expect(gone.log).toHaveLength(event.log.length + 1);
    const back = undoWithdraw(gone, late, "lucia");
    expect(back.log).toEqual(event.log);
    expect(back.confirmations.find((c) => c.personId === "lucia")).toEqual(
      event.confirmations.find((c) => c.personId === "lucia"),
    );
    expect(undoWithdraw(event, event, "lucia")).toBe(event);
  });
});

describe("salvar o formulário", () => {
  test("não apaga quem confirmou enquanto o formulário estava aberto", () => {
    const form = { ...ev("ensaio-coral"), title: "Ensaio geral", confirmations: [] };
    const saved = applyForm(ev("ensaio-coral"), form);
    expect(saved.title).toBe("Ensaio geral");
    expect(saved.confirmations).toEqual(ev("ensaio-coral").confirmations);
  });
  test("cancelar guarda o motivo e reativar limpa", () => {
    const canceled = cancelEvent(ev("ensaio-coral"), " Chuva ");
    expect([canceled.status, canceled.cancelReason]).toEqual(["canceled", "Chuva"]);
    const active = reactivateEvent(canceled);
    expect([active.status, active.cancelReason]).toEqual(["active", undefined]);
  });
});
