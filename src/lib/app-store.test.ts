import { describe, expect, test } from "vitest";
import { createSeed } from "@/data/seed";
import {
  deactivatePerson,
  deserialize,
  serialize,
  shiftExample,
  type AppState,
} from "@/lib/app-store";
import { birthdaysAround } from "@/lib/birthdays";
import { webAddress } from "@/lib/links";
import { findGroups } from "@/lib/group-presentation";
import { initialsOf, phoneOwner, searchPeople } from "@/lib/people";
import { spParts } from "@/lib/sp-date";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createSeed(now);
const state: AppState = {
  ...seed,
  viewer: "cida",
  cancelStyle: "tap",
  day: spParts(now).date,
  now,
  ready: true,
};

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
    const day = (id: string) => spParts(back.events.find((e) => e.id === id)!.date).date;
    expect(day("ensaio-coral")).toBe("2026-10-09");
    expect(day("encontro-meu")).toBe("2026-10-06");
    expect(back.day).toBe("2026-10-08");
  });
  test("cópia estragada não derruba o app", () => {
    expect(deserialize("{", now)).toBeNull();
    expect(deserialize("{}", now)).toBeNull();
    expect(shiftExample(seed.events, 0)).toBe(seed.events);
  });
  test("há sempre um encontro acontecendo, mesmo logo depois da meia-noite", () => {
    for (const time of ["00:10", "09:40", "23:50"]) {
      const moment = new Date(`2026-10-05T${time}:00-03:00`);
      const cafe = createSeed(moment).events.find((e) => e.id === "cafe-comunidade")!;
      expect(cafe.date.getTime()).toBeLessThanOrEqual(moment.getTime());
      expect(spParts(cafe.date).date).toBe("2026-10-05");
    }
  });
});

describe("pessoas", () => {
  test("busca por nome, apelido ou telefone, sem acentos", () => {
    const ids = (q: string) => searchPeople(seed.people, q).map((p) => p.personId);
    expect(ids("lucia")).toEqual(["lucia"]);
    expect(ids("cida")).toEqual(["cida"]);
    expect(ids("98155")).toEqual(["bia"]);
  });
  test("não aceita dois cadastros com o mesmo telefone", () => {
    expect(phoneOwner(seed.people, "11981553308")?.personId).toBe("bia");
    expect(phoneOwner(seed.people, "11981553308", "bia")).toBeUndefined();
  });
  test("iniciais usam o primeiro e o último nome", () => {
    expect([initialsOf("Maria da Silva Souza"), initialsOf("Bia"), initialsOf("")]).toEqual([
      "MS",
      "B",
      "?",
    ]);
  });
});

describe("aniversariantes", () => {
  test("respeita a escolha de cada pessoa e a ordem dos dias", () => {
    const list = birthdaysAround(seed.people, now, 7, 200);
    expect(list.map((b) => b.person.personId)).not.toContain("anselmo");
    expect(list.map((b) => b.offset)).toEqual([...list.map((b) => b.offset)].sort((a, b) => a - b));
    expect(list.find((b) => b.offset === 0)?.person.personId).toBe("lucia");
  });
  test("atravessa a virada do ano", () => {
    const person = { ...seed.people[0]!, birthday: "1990-01-02" };
    const [entry] = birthdaysAround([person], new Date("2026-12-30T12:00:00-03:00"));
    expect(entry?.offset).toBe(3);
  });
});

test("desativar tira a pessoa dos grupos e do que ainda vai acontecer, e guarda o histórico", () => {
  const real = new Date();
  const today = { ...state, ...createSeed(real) };
  const past = today.events.filter((e) => e.date <= real);
  const after = { ...today, ...deactivatePerson(today, "lucia") };
  expect(after.people.find((p) => p.personId === "lucia")?.active).toBe(false);
  for (const g of Object.values(after.groups))
    expect([...g.members, ...g.admins, ...g.responsibles]).not.toContain("lucia");
  for (const e of after.events)
    expect(e.confirmations.some((c) => c.personId === "lucia")).toBe(
      past.some((old) => old.id === e.id && old.confirmations.some((c) => c.personId === "lucia")),
    );
});

test("links: só endereços da internet são aceitos", () => {
  expect(webAddress("exemplo.com/fotos")).toBe("https://exemplo.com/fotos");
  expect(webAddress("javascript:alert(1)")).toBeNull();
  expect(webAddress("duas palavras")).toBeNull();
});

test("busca de grupos ignora acentos e deixa toda a comunidade de fora", () => {
  expect(findGroups(seed.groups, "ORACAO").map((g) => g.id)).toEqual(["oracao"]);
  expect(findGroups(seed.groups, "toda a comunidade")).toEqual([]);
});

function revive(key: string, value: unknown) {
  return (key === "date" || key === "deadline" || key === "at") && typeof value === "string"
    ? new Date(value)
    : value;
}
