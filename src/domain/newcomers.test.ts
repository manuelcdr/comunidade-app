import { expect, test } from "vitest";
import { graduate, hasNewcomers, stampNewcomer } from "@/domain/newcomers";
import type { CommunityData } from "@/domain/types";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createExample(now);
const isNew = (data: CommunityData) =>
  graduate(data, now).find((p) => p.personId === "davi")!.newcomer;
/** Davi in the choir rehearsal of last week, where there was a roll call. */
const came = (attended: boolean): CommunityData => ({
  ...seed,
  events: seed.events.map((e) =>
    e.id === "ensaio-passado"
      ? { ...e, confirmations: [...e.confirmations, { personId: "davi", guests: [], attended }] }
      : e,
  ),
});
const goal = (data: CommunityData, graduateAfter: number): CommunityData => ({
  ...data,
  entrySetup: { ...data.entrySetup, graduateAfter },
});

test("deixa de ser recém-chegado depois de participar", () => {
  expect(isNew(seed)).toBe(true);
  expect(isNew(came(true))).toBe(false);
  expect(isNew(came(false))).toBe(true);
  expect(isNew(goal(came(true), 2))).toBe(true);
  expect(isNew(goal(came(true), 0))).toBe(true);
});

test("marcar de novo recomeça a contagem", () => {
  const data = came(true);
  const davi = data.people.find((p) => p.personId === "davi")!;
  const again = stampNewcomer(davi, { ...davi, newcomer: false }, now);
  const people = data.people.map((p) => (p === davi ? again : p));
  expect(isNew({ ...data, people })).toBe(true);
});

test("sem Acolhimento ninguém é diferente, mas a marca volta com ele", () => {
  const off = (key: "welcome" | "newcomers"): CommunityData => {
    const data = came(true);
    const modules = { ...data.settings.modules, [key]: false };
    return { ...data, settings: { ...data.settings, modules } };
  };
  for (const key of ["welcome", "newcomers"] as const) {
    expect(hasNewcomers(off(key).settings.modules)).toBe(false);
    expect(isNew(off(key))).toBe(true);
  }
  expect(hasNewcomers(seed.settings.modules)).toBe(true);
});
