import { describe, expect, test } from "vitest";
import { createExample } from "@/example";
import {
  changeParticipation,
  effectiveMembers,
  findGroups,
  isValidWhatsappLink,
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
    expect(participationImpact(all, "coral", change, people).losingRoles).toContain("sergio");
    expect(g(changeParticipation(all, "coral", change, people), "coral").responsibles).toEqual([]);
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
