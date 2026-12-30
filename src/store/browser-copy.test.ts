import { describe, expect, test } from "vitest";
import { dayOf } from "@/domain/dates";
import { createExample } from "@/example";
import { deserialize, serialize, shiftExample } from "@/store/browser-copy";
import type { AppState } from "@/store/state";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createExample(now);
const state: AppState = {
  ...seed,
  viewer: "cida",
  day: dayOf(now),
  now,
  ready: true,
};

describe("exemplo guardado no navegador", () => {
  test("volta igual, com datas de verdade", () => {
    const back = deserialize(serialize(state), now)!;
    expect(back.viewer).toBe("cida");
    expect(back.events).toEqual(JSON.parse(JSON.stringify(seed.events), revive));
    expect(back.events[0]!.date).toBeInstanceOf(Date);
  });
  test("dias depois, os encontros de exemplo continuam perto de hoje; os criados não mudam", () => {
    const own = { ...seed.events[1]!, id: "encontro-meu" };
    const text = serialize({ ...state, events: [...seed.events, own] });
    const later = new Date("2026-10-08T09:00:00-03:00");
    const back = deserialize(text, later)!;
    const day = (id: string) => dayOf(back.events.find((e) => e.id === id)!.date);
    expect(day("ensaio-coral")).toBe("2026-10-09");
    expect(day("encontro-meu")).toBe("2026-10-06");
    expect(back.day).toBe("2026-10-08");
  });
  test("cópia estragada não derruba o app", () => {
    expect(deserialize("{", now)).toBeNull();
    expect(deserialize("{}", now)).toBeNull();
    expect(shiftExample(seed.events, 0)).toBe(seed.events);
  });
  test("há sempre um encontro acontecendo, mesmo logo depois da meia-noite", () => {
    for (const time of ["00:10", "09:40", "23:50"]) {
      const moment = new Date(`2026-10-05T${time}:00-03:00`);
      const cafe = createExample(moment).events.find((e) => e.id === "cafe-comunidade")!;
      expect(cafe.date.getTime()).toBeLessThanOrEqual(moment.getTime());
      expect(dayOf(cafe.date)).toBe("2026-10-05");
    }
  });
});

function revive(key: string, value: unknown) {
  return (key === "date" || key === "deadline" || key === "at") && typeof value === "string"
    ? new Date(value)
    : value;
}
