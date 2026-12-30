import { describe, expect, test } from "vitest";
import { COMMUNITY } from "@/data/community";
import { createSeed } from "@/data/seed";
import {
  accessImpact,
  accessesOf,
  accessSources,
  applyAccess,
  applyAccesses,
  canEditPerson,
  controlsAccesses,
  effectiveMembers,
  groupPermissions,
  isValidWhatsappLink,
  normalizeRoles,
  removeMember,
  sourceAllowed,
  type GroupMap,
} from "./group-rules";

const seed = createSeed(new Date("2026-10-05T14:00:00-03:00"));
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
    const access = {
      visibility: "public" as const,
      mode: "groups" as const,
      sources: ["jovens"],
    };
    expect(accessImpact(all, "coral", access, people).losingRoles).toContain("sergio");
    expect(g(applyAccess(all, "coral", access, people), "coral").responsibles).toEqual([]);
  });
});

describe("acessos", () => {
  test("administração geral tem todos os acessos", () => {
    expect(accessesOf(all, "cida", people).has("manage_groups")).toBe(true);
  });
  test("acessos dos grupos se somam e nunca se subtraem", () => {
    const map = change("acolhimento", { members: ["rosa", "paulo"] });
    const mine = accessesOf(map, "paulo", people);
    expect(mine.has("see_newcomers")).toBe(true);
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
  test("cadastro de quem tem mais poder fica fora do alcance", () => {
    const map: GroupMap = {
      ...all,
      secretaria: {
        ...g(all, "recepcao"),
        id: "secretaria",
        members: ["joana"],
        accesses: ["manage_people"],
      },
    };
    expect(canEditPerson(map, "joana", "lucia", people)).toBe(true);
    expect(canEditPerson(map, "joana", "cida", people)).toBe(false);
    expect(canEditPerson(map, "joana", "paulo", people)).toBe(false);
    expect(canEditPerson(map, "lucia", "joana", people)).toBe(false);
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
    const next = applyAccesses(all, "coral", ["manage_templates"], people);
    expect(g(next, "coral").mode).toBe("managed");
    expect(g(next, "coral").members).toEqual(g(all, "coral").members);
  });
  test("só quem cuida dos acessos vê o escudo e muda os participantes desses grupos", () => {
    const map = change("recepcao", { admins: ["paulo"] });
    const paulo = groupPermissions(map, "recepcao", "paulo", people);
    expect([paulo.seeAccesses, paulo.editParticipants, paulo.editProfile]).toEqual([
      false,
      false,
      true,
    ]);
    const cida = groupPermissions(map, "recepcao", "cida", people);
    expect([cida.seeAccesses, cida.editParticipants]).toEqual([true, true]);
  });
});

describe("permissões do grupo", () => {
  test("entrada aberta somente em grupo público", () => {
    expect(groupPermissions(all, "jovens", "mariana", people).canJoin).toBe(true);
    expect(
      groupPermissions(change("jovens", { visibility: "private" }), "jovens", "mariana", people)
        .canJoin,
    ).toBe(false);
  });
  test("grupo privativo só aparece para quem participa ou administra", () => {
    expect(groupPermissions(all, "acolhimento", "mariana", people).canSee).toBe(false);
    expect(groupPermissions(all, "acolhimento", "rosa", people).canSee).toBe(true);
  });
  test("grupo automático não permite entrar, sair nem editar participantes", () => {
    const p = groupPermissions(all, "convivencia", "cida", people);
    expect([p.canJoin, p.canLeave, p.editParticipants]).toEqual([false, false, false]);
  });
  test("administrador do grupo não escolhe administradores sem concessão", () => {
    const p = groupPermissions(all, "coral", "mariana", people);
    expect([p.editProfile, p.assignAdmins, p.manageAccesses]).toEqual([true, false, false]);
  });
  test("toda a comunidade não oferece ações individuais", () => {
    const p = groupPermissions(all, COMMUNITY, "cida", people);
    expect([p.canJoin, p.canLeave, p.editParticipants, p.editAccess]).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(p.assignAdmins).toBe(true);
  });
});

test("valida link de convite do WhatsApp", () => {
  expect(isValidWhatsappLink("https://chat.whatsapp.com/AbCdEf123456")).toBe(true);
  expect(isValidWhatsappLink("https://exemplo.com/grupo")).toBe(false);
});
