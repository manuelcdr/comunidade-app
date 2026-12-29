import { describe, expect, test } from "vitest";
import { findGroups } from "./group-search";

describe("busca de grupos", () => {
  test("ignora maiúsculas", () => {
    expect(findGroups("CORAL").map((group) => group.id)).toEqual(["coral"]);
  });
  test("ignora acentos", () => {
    expect(findGroups("oracao").map((group) => group.id)).toEqual(["oracao"]);
    expect(findGroups("CONVIVENCIA").map((group) => group.id)).toEqual(["convivencia"]);
  });
  test("mantém toda a comunidade fora dos resultados", () => {
    expect(findGroups("").map((group) => group.id)).toEqual([
      "coral",
      "convivencia",
      "oracao",
      "jovens",
      "acolhimento",
    ]);
    expect(findGroups("comunidade")).toEqual([]);
  });
  test("retorna vazio quando não há correspondência", () => {
    expect(findGroups("esportes")).toEqual([]);
  });
});
