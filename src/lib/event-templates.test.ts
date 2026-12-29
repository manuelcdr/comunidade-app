import { describe, expect, it } from "vitest";
import { seedEvents } from "@/data/community";
import {
  copyEvent,
  eventFromTemplate,
  seedTemplates,
  templateFromEvent,
} from "@/lib/event-templates";

const event = {
  ...seedEvents[0]!,
  deadline: new Date("2026-10-01T12:00:00-03:00"),
  confirmedPeople: [{ name: "A", initials: "A", phone: "1" }],
};

describe("modelos e cópias", () => {
  it("copiar encontro limpa prazo e confirmações", () => {
    const copy = copyEvent(event);
    expect(copy.deadline).toBeUndefined();
    expect(copy.confirmedPeople).toEqual([]);
    expect(copy.title).toBe(event.title);
    expect(copy.id).not.toBe(event.id);
  });
  it("modelo não guarda data, prazo nem confirmações", () => {
    const t = templateFromEvent(event) as unknown as Record<string, unknown>;
    expect(t["date"]).toBeUndefined();
    expect(t["deadline"]).toBeUndefined();
    expect(t["confirmedPeople"]).toBeUndefined();
  });
  it("alterar o encontro criado não altera o modelo", () => {
    const t = seedTemplates[0]!;
    const created = eventFromTemplate(t, event);
    created.contacts!.push({ name: "X", role: "", phone: "1" });
    created.guidance!.push("nova");
    expect(t.organizers).toHaveLength(1);
    expect(t.guidance).toHaveLength(1);
  });
});
