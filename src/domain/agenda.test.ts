import { describe, expect, test } from "vitest";
import { agendaFor, dayLabel } from "@/domain/agenda";
import { createContext } from "@/domain/permissions";
import { everyoneOf } from "@/domain/people";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const example = createExample(now);
const contextOf = (viewer: string) =>
  createContext({
    groups: example.groups,
    everyone: everyoneOf(example.people),
    viewer,
    modules: example.settings.modules,
    now,
  });

describe("nome do dia", () => {
  const label = (date: string) => dayLabel(new Date(`${date}T10:00:00-03:00`), now);
  test("hoje e amanhã ganham destaque", () => {
    expect(label("2026-10-05")).toMatch(/^Hoje, segunda/);
    expect(label("2026-10-06")).toMatch(/^Amanhã, terça/);
    expect(label("2026-10-07")).toMatch(/^Quarta/);
  });
  test("o ano só aparece em datas passadas de outro ano", () => {
    expect(label("2025-12-20")).toContain("2025");
    expect(label("2026-01-10")).not.toContain("2026");
    expect(label("2027-01-10")).not.toContain("2027");
  });
  test("o dia vale no horário de São Paulo, mesmo perto da meia-noite", () => {
    expect(dayLabel(new Date("2026-10-06T02:30:00Z"), now)).toMatch(/^Hoje/);
  });
});

describe("agenda", () => {
  const { next, past } = agendaFor(example.events, contextOf("cida"));
  test("os próximos vêm do mais perto, os passados do mais recente", () => {
    const keys = (days: typeof next) => days.map((d) => d.key);
    expect(keys(next)).toEqual([...keys(next)].sort());
    expect(keys(past)).toEqual([...keys(past)].sort().reverse());
    expect(next[0]?.key).toBe("2026-10-05");
    expect(past.every((d) => d.key < "2026-10-05")).toBe(true);
  });
  test("cada dia aparece uma vez, com todos os encontros dele", () => {
    const keys = [...next, ...past].map((d) => d.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect([...next, ...past].flatMap((d) => d.events)).toHaveLength(example.events.length);
  });
  test("quem só participa não vê encontros de grupos dos quais não faz parte", () => {
    const mine = agendaFor(example.events, contextOf("lucia"));
    const ids = [...mine.next, ...mine.past].flatMap((d) => d.events).map((e) => e.id);
    expect(ids).toContain("ensaio-coral");
    expect(ids).not.toContain("conversa-acolhimento");
  });
});
