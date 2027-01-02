import { describe, expect, test } from "vitest";
import { blankEvent, blankEventFor, copyEvent } from "@/domain/new-event";
import { eventFromTemplate, templateFromEvent } from "@/domain/templates";
import { COMMUNITY } from "@/domain/types";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createExample(now);
const event = {
  ...seed.events.find((e) => e.id === "ensaio-coral")!,
  deadline: new Date("2026-10-05T12:00:00-03:00"),
};

describe("criar do zero", () => {
  test("começa simples em qualquer grupo, com os responsáveis dele como organizadores", () => {
    for (const id of [COMMUNITY, "coral", "oracao"]) {
      const created = blankEventFor({ ...seed, now }, [id]);
      expect(created.controls).toMatchObject({
        attendance: false,
        payment: false,
        guests: false,
        showConfirmed: "list",
      });
      expect(created.contacts.map((c) => c.personId)).toEqual(seed.groups[id]!.responsibles);
    }
  });
});

describe("modelos e cópias", () => {
  test("copiar encontro limpa prazo, confirmações e histórico, e usa uma data futura", () => {
    const copy = copyEvent(event, now);
    expect(copy.deadline).toBeUndefined();
    expect(copy.confirmations).toEqual([]);
    expect(copy.log).toEqual([]);
    expect(copy.title).toBe(event.title);
    expect(copy.id).not.toBe(event.id);
    expect(copy.date.getTime()).toBeGreaterThan(now.getTime());
  });
  test("copiar um encontro cancelado cria um encontro ativo", () => {
    const copy = copyEvent({ ...event, status: "canceled", cancelReason: "Chuva" }, now);
    expect([copy.status, copy.cancelReason]).toEqual(["active", undefined]);
  });
  test("modelo não guarda data, prazo nem confirmações", () => {
    const t = templateFromEvent(event) as unknown as Record<string, unknown>;
    expect(t["date"]).toBeUndefined();
    expect(t["deadline"]).toBeUndefined();
    expect(t["confirmations"]).toBeUndefined();
  });
  test("alterar o encontro criado não altera o modelo", () => {
    const t = seed.templates[0]!;
    const created = eventFromTemplate(t, blankEvent(now));
    created.contacts.push({ name: "X", role: "", phone: "1" });
    created.guidance.push("nova");
    created.controls.guests = true;
    expect(t.organizers).toHaveLength(1);
    expect(t.guidance).toHaveLength(1);
    expect(t.controls.guests).toBe(false);
  });
  test("modelo para todos, usado por quem só administra um grupo, fica no grupo da pessoa", () => {
    const t = seed.templates.find((x) => x.audience.includes(COMMUNITY))!;
    const created = eventFromTemplate(t, blankEvent(now, { audience: ["coral"] }), ["coral"]);
    expect(created.audience).toEqual(["coral"]);
    expect(created.controls).toEqual(t.controls);
  });
});
