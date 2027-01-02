import { describe, expect, test } from "vitest";
import { searchPresence } from "@/domain/presence-search";
import { createExample } from "@/example";

const seed = createExample(new Date("2026-10-05T14:00:00-03:00"));
const [inside, outside, stopped] = seed.people.slice(0, 3).map((p, i) => ({
  ...p,
  nickname: undefined,
  name: ["Ana Lima", "Ana Souza", "Ana Antiga"][i]!,
  phone: ["(11) 90000-0001", "(11) 90000-0002", "(11) 90000-0003"][i]!,
  active: i < 2,
}));
const people = [stopped!, outside!, inside!];
const event = {
  ...seed.events[0]!,
  confirmations: [{ personId: inside!.personId, guests: [{ id: "g", name: "Zé Índio" }] }],
};
const names = (query: string) => {
  const { listed, others } = searchPresence(event, people, query);
  return [listed.map((l) => l.person.name), others.map((p) => p.name)];
};

describe("busca da lista de presença", () => {
  test("sem nada escrito, mostra só a lista", () => {
    expect(names("")).toEqual([["Ana Lima"], []]);
    expect(names("  ")).toEqual([["Ana Lima"], []]);
  });
  test("acha quem está na lista e quem ainda pode entrar, menos cadastros desativados", () => {
    expect(names("ana")).toEqual([["Ana Lima"], ["Ana Souza"]]);
    expect(names("souza")).toEqual([[], ["Ana Souza"]]);
  });
  test("acha pelo telefone e pelo nome do convidado", () => {
    expect(names("90000-0002")).toEqual([[], ["Ana Souza"]]);
    expect(names("indio")).toEqual([["Ana Lima"], []]);
  });
});
