import { describe, expect, test } from "vitest";
import { createExample } from "@/example";
import {
  apartGroups,
  canEditPerson,
  canJoinTo,
  createContext,
  destinations,
  groupPermissions,
  groupsSeenBy,
  requestPermissions,
} from "@/domain/permissions";
import { COMMUNITY, type CommunityEvent, type GroupMap } from "@/domain/types";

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
  test("em grupo automático ninguém entra nem sai sozinho, mas quem administra pode remover", () => {
    const p = groupPermissions(all, "convivencia", "cida", people);
    expect([p.canJoin, p.canLeave, p.editParticipants]).toEqual([false, false, true]);
    expect(groupPermissions(all, "convivencia", "mariana", people).editParticipants).toBe(false);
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
  test("na lista, primeiro os grupos de que a pessoa participa, cada parte por nome", () => {
    const seen = (viewer: string, query?: string) =>
      groupsSeenBy(
        createContext({
          groups: all,
          everyone: people,
          viewer,
          modules: seed.settings.modules,
          now: new Date(),
        }),
        query,
      ).map((x) => x.id);
    expect(seen("anselmo")).toEqual(["convivencia", "oracao", "coral", "jovens"]);
    expect(seen("anselmo", "co")).toEqual(["convivencia", "coral"]);
    expect(seen("cida").slice(0, 2)).toEqual(["convivencia", "coral"]);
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

describe("pedidos de entrada", () => {
  const as = (viewer: string, groups = all) =>
    createContext({
      groups,
      everyone: people,
      viewer,
      modules: seed.settings.modules,
      now: new Date("2026-10-05T14:00:00-03:00"),
    });
  const request = (id: string) => seed.requests.find((r) => r.id === id)!;
  const see = (viewer: string, id = "pedido-clara", answersFor: "team" | "leader" = "team") =>
    requestPermissions(
      request(id),
      as(viewer),
      {
        ...seed.entrySetup,
        ways: seed.entrySetup.ways.map((way) => ({ ...way, answersFor })),
      },
      seed.talks,
    );

  test("a equipe vê as respostas; quem conduz e a administração geral decidem", () => {
    expect(see("rosa")).toMatchObject({ team: true, decides: true, answers: "all" });
    expect(see("joana")).toMatchObject({ team: true, decides: false, answers: "all" });
    expect(see("cida")).toMatchObject({ decides: true, answers: "all" });
    expect(see("mariana")).toMatchObject({ team: false, decides: false, answers: null });
  });
  test("a comunidade pode deixar as respostas só com quem conduz", () => {
    expect(see("joana", "pedido-clara", "leader")).toMatchObject({ answers: null, notes: false });
    expect(see("rosa", "pedido-clara", "leader").answers).toBe("all");
    expect(see("cida", "pedido-clara", "leader").answers).toBe("all");
  });
  test("a mesma equipe recebe quem vem por qualquer forma", () => {
    for (const viewer of ["rosa", "joana", "cida"])
      expect(see(viewer, "pedido-teresa")).toMatchObject({ team: true, decides: true });
    expect(see("mariana", "pedido-teresa").team).toBe(false);
  });
  test("quem cadastra pessoas vê só o que não é reservado", () => {
    const map = change("recepcao", { accesses: ["manage_people"] });
    const p = requestPermissions(
      request("pedido-clara"),
      as("paulo", map),
      seed.entrySetup,
      seed.talks,
    );
    expect(p).toMatchObject({ team: false, answers: "open", notes: false });
  });
  test("aprovar não dá poder juntando a quem tem mais acessos", () => {
    expect(canJoinTo(as("rosa"), "lucia")).toBe(true);
    expect(canJoinTo(as("rosa"), "paulo")).toBe(false);
    expect(canJoinTo(as("rosa"), "cida")).toBe(false);
  });
});

describe("quem vê quem está em um grupo", () => {
  const as = (viewer: string, groups = all) =>
    createContext({
      groups,
      everyone: people,
      viewer,
      modules: seed.settings.modules,
      now: new Date("2026-10-05T14:00:00-03:00"),
    });
  const sees = (viewer: string, groups = all) =>
    groupPermissions(groups, "novatos", viewer, people).viewParticipants;
  test("quem participa pode não ver os outros; quem cuida sempre vê", () => {
    expect([sees("davi"), sees("rosa"), sees("cida")]).toEqual([false, true, true]);
    expect(groupPermissions(all, "novatos", "davi", people).canSee).toBe(true);
    expect(sees("davi", change("novatos", { hidesMembers: false }))).toBe(true);
    expect(sees("davi", change("novatos", { responsibles: ["davi"] }))).toBe(true);
  });
  const event = (audience: string[]): CommunityEvent => ({ ...seed.events[0]!, audience });
  const names = (viewer: string, audience: string[], groups = all) =>
    apartGroups(event(audience), as(viewer, groups)).map((a) => [
      a.group.id,
      a.people,
      a.seesNames,
    ]);
  test("separado nas listas, só quem cuida vê os nomes, e cada um se vê", () => {
    expect(names("mariana", [COMMUNITY])).toEqual([["novatos", ["aline", "davi"], false]]);
    expect(names("rosa", [COMMUNITY])).toEqual([["novatos", ["aline", "davi"], true]]);
    expect(names("paulo", [COMMUNITY])).toEqual([["novatos", ["aline", "davi"], true]]);
    expect(names("davi", [COMMUNITY])).toEqual([["novatos", ["aline"], false]]);
  });
  test("no encontro do próprio grupo, a lista também não conta quem participa", () => {
    const plain = change("novatos", { apart: false });
    expect(names("davi", [COMMUNITY], plain)).toEqual([]);
    expect(names("davi", ["novatos"], plain)).toEqual([["novatos", ["aline"], false]]);
    expect(names("rosa", ["novatos"], plain)).toEqual([]);
  });
  test("para onde um link pode levar: com acessos, só por quem pode dá-los", () => {
    const ids = (viewer: string, groups = all) =>
      destinations(as(viewer, groups)).map((group) => group.id);
    expect(ids("cida")).toContain("recepcao");
    expect(ids("cida")).not.toContain("convivencia");
    expect(ids("rosa")).toEqual(["novatos", "visitantes"]);
  });
});
