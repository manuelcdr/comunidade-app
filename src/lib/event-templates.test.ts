import { describe, expect, it } from "vitest";
import { COMMUNITY } from "@/data/community";
import { createSeed } from "@/data/seed";
import { blankEvent, copyEvent, eventFromTemplate, templateFromEvent } from "@/lib/event-templates";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createSeed(now);
const event = {
  ...seed.events.find((e) => e.id === "ensaio-coral")!,
  deadline: new Date("2026-10-05T12:00:00-03:00"),
};

describe("modelos e cópias", () => {
  it("copiar encontro limpa prazo, confirmações e histórico, e usa uma data futura", () => {
    const copy = copyEvent(event, now);
    expect(copy.deadline).toBeUndefined();
    expect(copy.confirmations).toEqual([]);
    expect(copy.log).toEqual([]);
    expect(copy.title).toBe(event.title);
    expect(copy.id).not.toBe(event.id);
    expect(copy.date.getTime()).toBeGreaterThan(now.getTime());
  });
  it("copiar um encontro cancelado cria um encontro ativo", () => {
    const copy = copyEvent({ ...event, status: "canceled", cancelReason: "Chuva" }, now);
    expect([copy.status, copy.cancelReason]).toEqual(["active", undefined]);
  });
  it("modelo não guarda data, prazo nem confirmações", () => {
    const t = templateFromEvent(event) as unknown as Record<string, unknown>;
    expect(t["date"]).toBeUndefined();
    expect(t["deadline"]).toBeUndefined();
    expect(t["confirmations"]).toBeUndefined();
  });
  it("alterar o encontro criado não altera o modelo", () => {
    const t = seed.templates[0]!;
    const created = eventFromTemplate(t, blankEvent(now));
    created.contacts.push({ name: "X", role: "", phone: "1" });
    created.guidance.push("nova");
    created.controls.guests = true;
    expect(t.organizers).toHaveLength(1);
    expect(t.guidance).toHaveLength(1);
    expect(t.controls.guests).toBe(false);
  });
  it("modelo para todos, usado por quem só administra um grupo, fica no grupo da pessoa", () => {
    const t = seed.templates.find((x) => x.audience.includes(COMMUNITY))!;
    const created = eventFromTemplate(t, blankEvent(now, { audience: ["coral"] }), ["coral"]);
    expect(created.audience).toEqual(["coral"]);
    expect(created.controls).toEqual(t.controls);
  });
});
