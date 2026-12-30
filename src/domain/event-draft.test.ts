import { describe, expect, test } from "vitest";
import { readEventDraft, toggleAudience, type EventDraft } from "@/domain/event-draft";
import { blankEvent } from "@/domain/new-event";
import { newTier } from "@/domain/tier-draft";
import { COMMUNITY } from "@/domain/types";

const now = new Date("2026-10-05T14:00:00-03:00");
const draft = (event: object = {}, rest: Partial<EventDraft> = {}): EventDraft => ({
  event: blankEvent(now, { title: " Almoço ", ...event }),
  guidance: " Levar suco \n\n Chegar cedo",
  tiers: [],
  ...rest,
});

describe("salvar o formulário do encontro", () => {
  test("limpa espaços e linhas vazias", () => {
    const result = readEventDraft(draft(), false);
    expect(result).toMatchObject({
      event: { title: "Almoço", guidance: ["Levar suco", "Chegar cedo"] },
    });
  });
  test("aponta a aba onde falta alguma coisa", () => {
    const where = (d: EventDraft, isTemplate = false) => {
      const result = readEventDraft(d, isTemplate);
      return "where" in result ? result.where : null;
    };
    const deadline = new Date("2030-01-01T10:00:00-03:00");
    const contacts = [{ name: "Ana", role: "", phone: "" }];
    expect(where(draft({ title: " " }))).toBe("encontro");
    expect(where(draft({ deadline }))).toBe("participacao");
    expect(where(draft({ deadline }), true)).toBeNull();
    expect(where(draft({ contacts }))).toBe("orientacoes");
    const contribution = { kind: "valor", tiers: [] };
    expect(where(draft({ contribution }, { tiers: [newTier()] }))).toBe("participacao");
  });
});

describe("para quem é o encontro", () => {
  const allowed = [COMMUNITY, "coral", "jovens"];
  test("toda a comunidade e grupos não se misturam", () => {
    expect(toggleAudience(["coral"], COMMUNITY, allowed)).toEqual([COMMUNITY]);
    expect(toggleAudience([COMMUNITY], "coral", allowed)).toEqual(["coral"]);
  });
  test("o primeiro grupo escolhido continua sendo o principal", () => {
    expect(toggleAudience(["coral"], "jovens", allowed)).toEqual(["coral", "jovens"]);
  });
  test("tirar o último grupo volta para todos, ou não muda para quem não pode convidar todos", () => {
    expect(toggleAudience(["coral"], "coral", allowed)).toEqual([COMMUNITY]);
    expect(toggleAudience(["coral"], "coral", ["coral"])).toBeNull();
  });
});
