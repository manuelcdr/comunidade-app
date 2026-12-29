import { describe, expect, test } from "vitest";
import {
  accessImpact,
  applyAccess,
  effectiveMembers,
  groupPermissions,
  isValidWhatsappLink,
  removeMember,
  sourceAllowed,
} from "./group-rules";
import { everyone, seedGroups } from "./group-store";

const all = seedGroups;
const people = everyone();

describe("participação", () => {
  test("toda a comunidade inclui todas as pessoas cadastradas", () => {
    expect(effectiveMembers(all, "comunidade", people).length).toBe(people.length);
  });
  test("participação por outros grupos não duplica pessoas", () => {
    const members = effectiveMembers(all, "convivencia", people);
    expect(new Set(members).size).toBe(members.length);
    expect(members).toContain("anselmo");
  });
  test("bloqueia o próprio grupo e dependências circulares", () => {
    expect(sourceAllowed(all, "coral", "coral")).toBe(false);
    expect(sourceAllowed(all, "coral", "convivencia")).toBe(false);
    expect(sourceAllowed(all, "jovens", "coral")).toBe(true);
  });
  test("remover alguém retira seus papéis de administrador e responsável", () => {
    const next = removeMember(all, "coral", "sergio", people);
    expect(next.coral.admins).not.toContain("sergio");
    expect(next.coral.responsibles).not.toContain("sergio");
  });
  test("mudança para participação automática informa quem perde vínculos", () => {
    const impact = accessImpact(
      all,
      "coral",
      { visibility: "public", mode: "groups", sources: ["jovens"] },
      people,
    );
    expect(impact.losingRoles).toContain("sergio");
    const next = applyAccess(
      all,
      "coral",
      { visibility: "public", mode: "groups", sources: ["jovens"] },
      people,
    );
    expect(next.coral.admins).toEqual([]);
  });
});

describe("permissões", () => {
  test("entrada aberta somente em grupo público", () => {
    expect(groupPermissions(all, "jovens", "mariana", false, people).canJoin).toBe(true);
    const priv = { ...all, jovens: { ...all.jovens, visibility: "private" as const } };
    expect(groupPermissions(priv, "jovens", "mariana", false, people).canJoin).toBe(false);
  });
  test("grupo automático não permite entrar, sair nem editar participantes", () => {
    const p = groupPermissions(all, "convivencia", "mariana", true, people);
    expect([p.canJoin, p.canLeave, p.editParticipants]).toEqual([false, false, false]);
  });
  test("administrador do grupo não atribui administradores sem concessão", () => {
    const p = groupPermissions(all, "coral", "mariana", false, people);
    expect(p.editProfile).toBe(true);
    expect(p.assignAdmins).toBe(false);
    expect(p.manageGrants).toBe(false);
  });
  test("toda a comunidade não oferece ações individuais", () => {
    const p = groupPermissions(all, "comunidade", "mariana", true, people);
    expect([p.canJoin, p.canLeave, p.editParticipants, p.editAccess]).toEqual([
      false,
      false,
      false,
      false,
    ]);
  });
});

test("valida link de convite do WhatsApp", () => {
  expect(isValidWhatsappLink("https://chat.whatsapp.com/AbCdEf123456")).toBe(true);
  expect(isValidWhatsappLink("https://exemplo.com/grupo")).toBe(false);
});
