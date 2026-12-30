import { describe, expect, test } from "vitest";
import { createExample } from "@/example";
import { canEditPerson, groupPermissions } from "@/domain/permissions";
import { COMMUNITY, type GroupMap } from "@/domain/types";

const seed = createExample(new Date("2026-10-05T14:00:00-03:00"));
const all = seed.groups;
const people = seed.people.map((p) => p.personId);
const g = (map: GroupMap, id: string) => map[id]!;
const change = (id: string, patch: object): GroupMap => ({
  ...all,
  [id]: { ...g(all, id), ...patch },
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
    expect([p.canJoin, p.canLeave, p.editParticipants, p.editParticipation]).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(p.assignAdmins).toBe(true);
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

describe("cadastro de pessoas", () => {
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
});
