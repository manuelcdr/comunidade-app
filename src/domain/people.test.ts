import { describe, expect, test } from "vitest";
import { initialsOf, phoneOwner, searchPeople } from "@/domain/people";
import { createExample } from "@/example";

const seed = createExample(new Date("2026-10-05T14:00:00-03:00"));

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
