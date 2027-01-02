import { describe, expect, test } from "vitest";
import { dayOf } from "@/domain/dates";
import { createExample } from "@/example";
import { deserialize, serialize, shiftExample } from "@/store/browser-copy";
import type { AppState } from "@/store/state";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createExample(now);
const state: AppState = {
  ...seed,
  viewer: "cida",
  day: dayOf(now),
  now,
  ready: true,
};

/** The same community, as it was kept when whoever was arriving had a mark instead of a group. */
function old() {
  const { novatos: _new, visitantes: _next, ...groups } = seed.groups;
  const [first, second] = seed.entrySetup.ways.map(
    ({ id: _id, name: _name, group, profile: _profile, ...way }) => ({
      ...way,
      newcomer: Boolean(group),
    }),
  );
  return {
    ...state,
    people: seed.people.map((p) =>
      ["aline", "davi"].includes(p.personId) ? { ...p, newcomer: true } : p,
    ),
    groups: {
      ...groups,
      acolhimento: {
        ...seed.groups["acolhimento"]!,
        accesses: ["see_newcomers", "manage_welcome"],
      },
    },
    settings: {
      ...seed.settings,
      newcomerTerm: "novato",
      modules: { ...seed.settings.modules, newcomers: true },
    },
    entrySetup: { name: "Acolhimento", graduateAfter: 1, welcome: first!, registration: second! },
    requests: seed.requests.map(({ way, groupId: _group, ...r }) => ({
      ...r,
      kind: way === "ja-participo" ? "registration" : "welcome",
    })),
  };
}

describe("exemplo guardado no navegador", () => {
  test("volta igual, com datas de verdade", () => {
    const back = deserialize(serialize(state), now)!;
    expect(back.viewer).toBe("cida");
    expect(back.events).toEqual(JSON.parse(JSON.stringify(seed.events), revive));
    expect(back.events[0]!.date).toBeInstanceOf(Date);
  });
  test("dias depois, os encontros de exemplo continuam perto de hoje; os criados não mudam", () => {
    const own = { ...seed.events[1]!, id: "encontro-meu" };
    const text = serialize({ ...state, events: [...seed.events, own] });
    const later = new Date("2026-10-08T09:00:00-03:00");
    const back = deserialize(text, later)!;
    const day = (id: string) => dayOf(back.events.find((e) => e.id === id)!.date);
    expect(day("ensaio-coral")).toBe("2026-10-09");
    expect(day("encontro-meu")).toBe("2026-10-06");
    expect(back.day).toBe("2026-10-08");
  });
  test("cópia de antes de haver formas de entrar recebe o que falta e guarda o que já tinha", () => {
    const { requests: _r, talks: _t, entrySetup: _s, ...before } = old();
    const copy = {
      ...before,
      events: seed.events.filter((e) => !e.welcome),
      groups: {
        ...before.groups,
        acolhimento: { ...before.groups.acolhimento, accesses: ["see_newcomers"] },
      },
      settings: {
        ...before.settings,
        name: "Minha comunidade",
        newcomerTerm: undefined,
        menu: undefined,
        modules: {
          birthdays: false,
          links: true,
          guests: true,
          payments: true,
          newcomers: true,
        },
      },
    };
    const later = new Date("2026-10-08T09:00:00-03:00");
    const back = deserialize(serialize(copy as unknown as AppState), later)!;
    expect(back.settings.name).toBe("Minha comunidade");
    expect(back.settings.modules).toMatchObject({ birthdays: false, welcome: true, events: true });
    expect(back.settings.menu).toEqual(["events"]);
    expect(back.groups["novatos"]).toMatchObject({
      name: "Recém-chegados",
      members: ["aline", "davi"],
    });
    expect(back.groups["acolhimento"]!.accesses).toEqual(["manage_welcome"]);
    expect(back.requests.length).toBe(seed.requests.length);
    const talk = back.talks.find((t) => t.id === "conversa-1")!;
    const event = back.events.find((e) => e.id === "boas-vindas-1")!;
    expect([dayOf(talk.date), dayOf(event.date)]).toEqual(["2026-10-13", "2026-10-17"]);
    // And it stays right in the following days.
    const again = deserialize(serialize(back), new Date("2026-10-09T09:00:00-03:00"))!;
    expect(dayOf(again.talks.find((t) => t.id === "conversa-1")!.date)).toBe("2026-10-14");
    expect(again.events.filter((e) => e.welcome)).toHaveLength(2);
  });
  test("cópia de quando Acolhida e Cadastro eram dois recursos vira um só, sem perder escolhas", () => {
    const { welcome, registration } = old().entrySetup;
    const without = ({ on: _on, newcomer: _new, ...rest }: Record<string, unknown>) => rest;
    const copy = (modules: object) => ({
      ...old(),
      entrySetup: {
        welcome: { ...without(welcome), name: "Acolhida", graduateAfter: 3, talk: false },
        registration: { ...without(registration), name: "Cadastro", title: "Meu título" },
      },
      settings: {
        ...old().settings,
        menu: ["events", "registration", "welcome"],
        modules: { ...old().settings.modules, ...modules },
      },
      groups: {
        ...old().groups,
        coral: { ...seed.groups["coral"]!, accesses: ["manage_registrations"] },
        jovens: {
          ...seed.groups["jovens"]!,
          accesses: ["manage_welcome", "manage_registrations"],
        },
      },
    });
    const read = (modules: object) =>
      deserialize(serialize(copy(modules) as unknown as AppState), now)!;
    const back = read({ welcome: false, registration: true });
    expect(back.entrySetup).toMatchObject({
      name: "Acolhimento",
      ways: [
        { id: "quero-conhecer", on: false, group: "novatos", talk: false },
        { id: "ja-participo", on: true, group: undefined, title: "Meu título" },
      ],
    });
    expect(back.groups["novatos"]!.stay).toEqual({ unit: "events", count: 3 });
    expect(back.settings.modules).toEqual(seed.settings.modules);
    expect(back.settings.menu).toEqual(["events", "welcome"]);
    expect(back.groups["coral"]!.accesses).toEqual(["manage_welcome"]);
    expect(back.groups["jovens"]!.accesses).toEqual(["manage_welcome"]);
    expect(deserialize(serialize(back), now)!.entrySetup).toEqual(
      JSON.parse(JSON.stringify(back.entrySetup)),
    );
    // Com os dois desligados, o recurso fica desligado e volta com as duas formas de entrar.
    const off = read({ welcome: false, registration: false });
    expect(off.settings.modules.welcome).toBe(false);
    expect(off.entrySetup.ways.map((way) => way.on)).toEqual([true, true]);
  });
  test("cópia de quando quem chegava tinha uma marca: a marca vira um grupo com o mesmo nome", () => {
    const back = deserialize(serialize(old() as unknown as AppState), now)!;
    expect(back.groups["novatos"]).toMatchObject({
      name: "Novatos",
      visibility: "private",
      members: ["aline", "davi"],
      stay: { unit: "events", count: 1 },
      apart: true,
      hidesMembers: true,
      admins: ["cida", "rosa"],
    });
    expect(back.entrySetup.ways.map((way) => [way.id, way.name, way.group, way.profile])).toEqual([
      ["quero-conhecer", "Quero conhecer", "novatos", false],
      ["ja-participo", "Já sou da casa", undefined, true],
    ]);
    const request = (id: string) => back.requests.find((r) => r.id === id)!;
    expect(request("pedido-teresa").way).toBe("ja-participo");
    expect(request("pedido-davi")).toMatchObject({ way: "quero-conhecer", groupId: "novatos" });
    expect(JSON.stringify(back)).not.toContain("newcomer");
    // Quem não diferenciava ninguém continua sem diferenciar.
    const plain = old();
    plain.settings.modules.newcomers = false;
    const same = deserialize(serialize(plain as unknown as AppState), now)!;
    expect(same.groups["novatos"]).toBeUndefined();
    expect(same.entrySetup.ways.map((way) => way.group)).toEqual([undefined, undefined]);
  });
  test("cópia de quando o pagamento era só pago ou não soma o que já estava marcado", () => {
    const old = seed.events.map((e) =>
      e.id === "almoco-comunidade"
        ? {
            ...e,
            confirmations: [
              {
                personId: "sergio",
                tierId: "adulto",
                paid: true,
                guests: [
                  { id: "a", name: "Marta", tierId: "convidado", paid: true },
                  { id: "b", name: "Theo", tierId: "crianca", paid: false },
                ],
              },
              { personId: "bia", tierId: "adulto", paid: false, guests: [] },
            ],
          }
        : e,
    );
    const back = deserialize(serialize({ ...state, events: old }), now)!;
    const again = deserialize(serialize(back), now)!;
    for (const s of [back, again]) {
      const [sergio, bia] = s.events.find((e) => e.id === "almoco-comunidade")!.confirmations;
      expect(sergio!.payment).toEqual({ amount: 55 });
      expect(JSON.stringify([sergio, bia])).not.toContain("paid");
      expect(bia!.payment).toBeUndefined();
    }
  });
  test("cópia estragada não derruba o app", () => {
    expect(deserialize("{", now)).toBeNull();
    expect(deserialize("{}", now)).toBeNull();
    expect(shiftExample(seed.events, 0)).toBe(seed.events);
  });
  test("há sempre um encontro acontecendo, mesmo logo depois da meia-noite", () => {
    for (const time of ["00:10", "09:40", "23:50"]) {
      const moment = new Date(`2026-10-05T${time}:00-03:00`);
      const cafe = createExample(moment).events.find((e) => e.id === "cafe-comunidade")!;
      expect(cafe.date.getTime()).toBeLessThanOrEqual(moment.getTime());
      expect(dayOf(cafe.date)).toBe("2026-10-05");
    }
  });
  test("cópia com padrões de encontro nos grupos abre sem eles, e os encontros ficam como estavam", () => {
    const controls = { attendance: true, payment: false, guests: true, guestLimit: 3 };
    const groups = { ...seed.groups, coral: { ...seed.groups["coral"]!, controls } };
    const copy = deserialize(serialize({ ...state, groups }), now)!;
    expect("controls" in copy.groups["coral"]!).toBe(false);
    expect(copy.groups).toEqual(seed.groups);
    expect(copy.events.map((e) => e.controls)).toEqual(seed.events.map((e) => e.controls));
  });
});

function revive(key: string, value: unknown) {
  return (key === "date" || key === "deadline" || key === "at") && typeof value === "string"
    ? new Date(value)
    : value;
}
