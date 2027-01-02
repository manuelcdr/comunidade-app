import { describe, expect, test } from "vitest";
import { createExample } from "@/example";
import {
  addMembers,
  alsoLeaves,
  changeParticipation,
  effectiveMembers,
  findGroups,
  isValidWhatsappLink,
  leftOutOf,
  normalizeRoles,
  participationImpact,
  removeMember,
  sourceAllowed,
} from "@/domain/groups";
import { COMMUNITY, type GroupMap } from "@/domain/types";

const seed = createExample(new Date("2026-10-05T14:00:00-03:00"));
const all = seed.groups;
const people = seed.people.map((p) => p.personId);
const g = (map: GroupMap, id: string) => map[id]!;
const change = (id: string, patch: object): GroupMap => ({
  ...all,
  [id]: { ...g(all, id), ...patch },
});

const now = new Date("2026-10-05T14:00:00-03:00");

describe("participação", () => {
  test("toda a comunidade inclui todas as pessoas ativas", () => {
    expect(effectiveMembers(all, COMMUNITY, people)).toHaveLength(people.length);
  });
  test("participação por outros grupos não duplica pessoas", () => {
    const members = effectiveMembers(all, "convivencia", people);
    expect(new Set(members).size).toBe(members.length);
    expect(members).toContain("anselmo");
  });
  test("pessoa desativada deixa de participar", () => {
    const active = people.filter((p) => p !== "sergio");
    expect(effectiveMembers(all, "coral", active)).not.toContain("sergio");
  });
  test("bloqueia o próprio grupo e dependências circulares", () => {
    expect(sourceAllowed(all, "coral", "coral")).toBe(false);
    expect(sourceAllowed(all, "coral", "convivencia")).toBe(false);
    expect(sourceAllowed(all, "jovens", "coral")).toBe(true);
  });
  test("quem sai deixa de ser responsável, mas pode continuar administrando", () => {
    const next = removeMember(all, "coral", "sergio", people);
    expect(g(next, "coral").responsibles).not.toContain("sergio");
    expect(g(next, "coral").admins).toContain("sergio");
  });
  test("removida de um grupo automático, a pessoa fica fora até ser trazida de volta", () => {
    const next = removeMember(all, "convivencia", "anselmo", people);
    expect(effectiveMembers(next, "convivencia", people)).not.toContain("anselmo");
    expect(effectiveMembers(next, "oracao", people)).toContain("anselmo");
    expect(leftOutOf(next, "convivencia", people)).toEqual(["anselmo"]);
    const back = addMembers(next, "convivencia", ["anselmo"], now);
    expect(effectiveMembers(back, "convivencia", people)).toContain("anselmo");
    expect(leftOutOf(back, "convivencia", people)).toEqual([]);
  });
  test("quem saiu também do grupo de origem não aparece entre os que ficaram de fora", () => {
    const out = removeMember(all, "convivencia", "anselmo", people);
    expect(
      leftOutOf(removeMember(out, "oracao", "anselmo", people), "convivencia", people),
    ).toEqual([]);
  });
  test("quem foi removido continua fora quando o grupo deixa de ser automático", () => {
    const out = removeMember(all, "convivencia", "anselmo", people);
    const manual = { visibility: "public" as const, mode: "managed" as const, sources: [] };
    const next = changeParticipation(out, "convivencia", manual, people, now);
    expect(g(next, "convivencia").members).not.toContain("anselmo");
    expect(g(next, "convivencia").leftOut).toBeUndefined();
  });
  test("avisa de quais grupos a pessoa sai junto", () => {
    const names = (person: string) => alsoLeaves(all, "coral", person, people).map((x) => x.id);
    expect(names("davi")).toEqual(["convivencia"]);
    // Quem também está na Oração continua na Convivência.
    expect(names("mariana")).toEqual([]);
  });
  test("administrador não precisa participar; responsável precisa", () => {
    const next = normalizeRoles(change("jovens", { admins: ["cida"], responsibles: ["cida"] }), [
      ...people,
    ]);
    expect(g(next, "jovens").admins).toEqual(["cida"]);
    expect(g(next, "jovens").responsibles).toEqual([]);
  });
  test("mudança para participação automática informa quem deixa de ser responsável", () => {
    const change = {
      visibility: "public" as const,
      mode: "groups" as const,
      sources: ["jovens"],
    };
    expect(participationImpact(all, "coral", change, people, now).losingRoles).toContain("sergio");
    expect(g(changeParticipation(all, "coral", change, people, now), "coral").responsibles).toEqual(
      [],
    );
  });
});

test("busca de grupos ignora acentos e deixa toda a comunidade de fora", () => {
  expect(findGroups(all, "ORACAO").map((x) => x.id)).toEqual(["oracao"]);
  expect(findGroups(all, "toda a comunidade")).toEqual([]);
});

test("valida link de convite do WhatsApp", () => {
  expect(isValidWhatsappLink("https://chat.whatsapp.com/AbCdEf123456")).toBe(true);
  expect(isValidWhatsappLink("https://exemplo.com/grupo")).toBe(false);
});
