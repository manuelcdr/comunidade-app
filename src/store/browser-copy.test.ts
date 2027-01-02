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
  test("cópia de antes da Acolhida recebe o que falta e guarda o que já tinha", () => {
    const { requests: _r, talks: _t, entrySetup: _s, ...before } = state;
    const old = {
      ...before,
      events: seed.events.filter((e) => !e.welcome),
      settings: {
        ...seed.settings,
        name: "Minha comunidade",
        newcomerTerm: undefined,
        menu: undefined,
        modules: {
          birthdays: false,
          links: true,
          guests: true,
          payments: true,
          newcomers: true,
        },
      },
    } as unknown as AppState;
    const later = new Date("2026-10-08T09:00:00-03:00");
    const back = deserialize(serialize(old), later)!;
    expect(back.settings).toMatchObject({
      name: "Minha comunidade",
      newcomerTerm: "recem-chegado",
    });
    expect(back.settings.modules).toMatchObject({ birthdays: false, welcome: true, events: true });
    expect(back.settings.menu).toEqual(["events"]);
    expect(back.requests.length).toBe(seed.requests.length);
    const talk = back.talks.find((t) => t.id === "conversa-1")!;
    const event = back.events.find((e) => e.id === "boas-vindas-1")!;
    expect([dayOf(talk.date), dayOf(event.date)]).toEqual(["2026-10-13", "2026-10-17"]);
    // And it stays right in the following days.
    const again = deserialize(serialize(back), new Date("2026-10-09T09:00:00-03:00"))!;
    expect(dayOf(again.talks.find((t) => t.id === "conversa-1")!.date)).toBe("2026-10-14");
    expect(again.events.filter((e) => e.welcome)).toHaveLength(2);
  });
  test("cópia de quando o pagamento era só pago ou não soma o que já estava marcado", () => {
    const old = seed.events.map((e) =>
      e.id === "almoco-comunidade"
        ? {
            ...e,
            confirmations: [
              {
                personId: "sergio",
                tierId: "adulto",
                paid: true,
                guests: [
                  { id: "a", name: "Marta", tierId: "convidado", paid: true },
                  { id: "b", name: "Theo", tierId: "crianca", paid: false },
                ],
              },
              { personId: "bia", tierId: "adulto", paid: false, guests: [] },
            ],
          }
        : e,
    );
    const back = deserialize(serialize({ ...state, events: old }), now)!;
    const again = deserialize(serialize(back), now)!;
    for (const s of [back, again]) {
      const [sergio, bia] = s.events.find((e) => e.id === "almoco-comunidade")!.confirmations;
      expect(sergio!.payment).toEqual({ amount: 55 });
      expect(JSON.stringify([sergio, bia])).not.toContain("paid");
      expect(bia!.payment).toBeUndefined();
    }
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
