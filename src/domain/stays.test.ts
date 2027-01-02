import { describe, expect, test } from "vitest";
import { changeParticipation, participationOf } from "@/domain/groups";
import { endStays, lastDay, leavingAtOnce, nextAllowed, stayOf } from "@/domain/stays";
import type { CommunityData, GroupMap, GroupState, Stay } from "@/domain/types";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createExample(now);
const people = seed.people.map((p) => p.personId);
const novatos = (patch: Partial<GroupState>): GroupMap => ({
  ...seed.groups,
  novatos: { ...seed.groups["novatos"]!, ...patch },
});
const stay = (values: Partial<Stay>) => novatos({ stay: { unit: "events", count: 1, ...values } });
/** Davi in the choir rehearsal of last week, where there was a roll call. */
const came = (attended: boolean): Pick<CommunityData, "events"> => ({
  events: seed.events.map((e) =>
    e.id === "ensaio-passado"
      ? { ...e, confirmations: [...e.confirmations, { personId: "davi", guests: [], attended }] }
      : e,
  ),
});
const inside = (groups: GroupMap, id = "novatos") => groups[id]!.members;

describe("até quando a pessoa fica no grupo", () => {
  test("sai depois de participar e vai para o próximo grupo", () => {
    expect(inside(endStays(seed.groups, seed, now))).toEqual(["aline", "davi"]);
    const after = endStays(seed.groups, came(true), now);
    expect(inside(after)).toEqual(["aline"]);
    expect(inside(after, "visitantes")).toEqual(["helena", "davi"]);
    expect(after["novatos"]!.joined).not.toHaveProperty("davi");
    // Outra vez, nada muda.
    expect(endStays(after, came(true), now)).toBe(after);
  });
  test("faltar não conta, e sem prazo ninguém sai sozinho", () => {
    expect(inside(endStays(seed.groups, came(false), now))).toContain("davi");
    expect(inside(endStays(stay({ count: 2 }), came(true), now))).toContain("davi");
    expect(inside(endStays(novatos({ stay: undefined }), came(true), now))).toContain("davi");
  });
  test("só conta o que aconteceu depois de entrar", () => {
    const groups = novatos({ joined: { davi: now } });
    expect(inside(endStays(groups, came(true), now))).toContain("davi");
  });
  test("sem próximo grupo, ou se ele não recebe pessoas, a pessoa só sai", () => {
    for (const next of [undefined, "convivencia", "nenhum"]) {
      const after = endStays(stay({ next }), came(true), now);
      expect(inside(after)).toEqual(["aline"]);
      expect(inside(after, "visitantes")).toEqual(["helena"]);
    }
  });
  test("quem cuida do grupo não sai com o tempo", () => {
    expect(inside(endStays(novatos({ admins: ["davi"] }), came(true), now))).toContain("davi");
    expect(stayOf(novatos({ responsibles: ["davi"] })["novatos"]!, "davi", [], now)).toBeNull();
  });
  test("por tempo, o mês curto termina no último dia", () => {
    const since = new Date("2026-01-31T20:00:00-03:00");
    expect(lastDay({ unit: "months", count: 1 }, since)).toBe("2026-02-28");
    expect(lastDay({ unit: "weeks", count: 2 }, since)).toBe("2026-02-14");
    expect(lastDay({ unit: "months", count: 11 }, since)).toBe("2026-12-31");
    const after = (count: number) => inside(endStays(stay({ unit: "weeks", count }), seed, now));
    expect(after(2)).toEqual([]);
    expect(after(3)).toEqual(["aline", "davi"]);
  });
  test("ao ligar o prazo, a contagem começa de agora para quem já está", () => {
    const change = {
      ...participationOf(seed.groups["jovens"]!),
      stay: { unit: "weeks", count: 1 },
    };
    const groups = changeParticipation(seed.groups, "jovens", change as never, people, now);
    expect(Object.keys(groups["jovens"]!.joined!)).toEqual(["bia", "tiago", "aline", "davi"]);
    expect(leavingAtOnce(groups, "jovens", seed, now)).toEqual([]);
    const later = new Date("2026-10-13T14:00:00-03:00");
    // Bia administra e Tiago é responsável.
    expect(leavingAtOnce(groups, "jovens", seed, later)).toEqual(["aline", "davi"]);
  });
  test("o próximo grupo não pode trazer a pessoa de volta", () => {
    expect(nextAllowed(seed.groups, "novatos", "novatos")).toBe(false);
    expect(nextAllowed(seed.groups, "visitantes", "novatos")).toBe(false);
    expect(nextAllowed(seed.groups, "novatos", "jovens")).toBe(true);
    expect(nextAllowed(seed.groups, "novatos", "convivencia")).toBe(false);
  });
});
