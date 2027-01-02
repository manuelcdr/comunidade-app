import { describe, expect, test } from "vitest";
import { accessesOf, accessSources, changeAccesses, controlsAccesses } from "@/domain/access";
import { createExample } from "@/example";
import type { GroupMap } from "@/domain/types";

const seed = createExample(new Date("2026-10-05T14:00:00-03:00"));
const all = seed.groups;
const people = seed.people.map((p) => p.personId);
const g = (map: GroupMap, id: string) => map[id]!;
const change = (id: string, patch: object): GroupMap => ({
  ...all,
  [id]: { ...g(all, id), ...patch },
});

describe("acessos", () => {
  test("administração geral tem todos os acessos", () => {
    expect(accessesOf(all, "cida", people).has("manage_groups")).toBe(true);
  });
  test("acessos dos grupos se somam e nunca se subtraem", () => {
    const map = change("acolhimento", { members: ["rosa", "paulo"] });
    const mine = accessesOf(map, "paulo", people);
    expect(mine.has("manage_welcome")).toBe(true);
    expect(mine.has("manage_attendance")).toBe(true);
    expect(mine.has("manage_people")).toBe(false);
  });
  test("cuidar da presença inclui ver todos os encontros", () => {
    expect(accessesOf(all, "paulo", people).has("see_all_events")).toBe(true);
    expect(accessesOf(all, "lucia", people).size).toBe(0);
  });
  test("administrar um grupo com acessos não dá os acessos a quem não participa", () => {
    const map = change("recepcao", { admins: ["lucia"] });
    expect(accessesOf(map, "lucia", people).size).toBe(0);
  });
  test("ninguém dá um acesso que não tem", () => {
    const map: GroupMap = {
      ...all,
      secretaria: {
        ...g(all, "recepcao"),
        id: "secretaria",
        members: ["joana"],
        accesses: ["manage_groups"],
      },
    };
    expect(controlsAccesses(map, "secretaria", "joana", people)).toBe(true);
    expect(controlsAccesses(map, "recepcao", "joana", people)).toBe(false);
    expect(controlsAccesses(map, "recepcao", "cida", people)).toBe(true);
  });
  test("mostra de qual grupo vem cada acesso", () => {
    const list = accessSources(all, "paulo", people);
    expect(list.map((a) => a.key)).toEqual([
      "see_all_events",
      "manage_attendance",
      "manage_payments",
    ]);
    expect(list.every((a) => a.from.join() === "recepcao")).toBe(true);
  });
  test("grupo com acessos passa a ser gerenciado e mantém quem já participa", () => {
    const next = changeAccesses(all, "coral", ["manage_templates"], people, new Date());
    expect(g(next, "coral").mode).toBe("managed");
    expect(g(next, "coral").members).toEqual(g(all, "coral").members);
  });
});
