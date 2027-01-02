import { describe, expect, test } from "vitest";
import { adjustLine, updateParticipation } from "@/domain/events";
import {
  balanceOf,
  isUsual,
  otherPayment,
  paymentText,
  paymentTotals,
  usualPayment,
} from "@/domain/payments";
import type { CommunityEvent, Confirmation, Payment } from "@/domain/types";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const lunch = createExample(now).events.find((e) => e.id === "almoco-comunidade")!;
const family: Confirmation = {
  personId: "joana",
  tierId: "adulto",
  guests: [{ id: "g", name: "Caio", tierId: "crianca" }],
};
const paid = (payment: Payment | undefined): Confirmation => ({ ...family, payment });
const free: CommunityEvent = { ...lunch, contribution: { kind: "voluntario" } };

describe("pagamento com valor", () => {
  test("um toque anota a família inteira, e outro pode desfazer", () => {
    expect(usualPayment(lunch, family)).toEqual({ amount: 37 });
    expect(isUsual(lunch, family)).toBe(false);
    expect(isUsual(lunch, paid({ amount: 37 }))).toBe(true);
  });
  test("menos do que o previsto: continua faltando, ou ficou combinado", () => {
    const later = paid(otherPayment(lunch, family, 20, false));
    expect(balanceOf(lunch, later)).toEqual({ due: 37, received: 20, missing: 17 });
    expect(paymentText(lunch, later)).toBe("R$ 20 pago, faltam R$ 17");
    const agreed = paid(otherPayment(lunch, family, 20, true));
    expect(balanceOf(lunch, agreed).missing).toBe(0);
    expect(paymentText(lunch, agreed)).toBe("R$ 20 pago");
    expect([later, agreed].map((c) => isUsual(lunch, c))).toEqual([false, false]);
  });
  test("mais do que o previsto soma o valor real, sem ficar devendo nem sobrando", () => {
    const more = paid(otherPayment(lunch, family, 50, true));
    expect(more.payment).toEqual({ amount: 50 });
    expect(balanceOf(lunch, more)).toEqual({ due: 37, received: 50, missing: 0 });
  });
  test("nada recebido: isento se combinado, a pagar se não", () => {
    const exempt = paid(otherPayment(lunch, family, undefined, true));
    expect(paymentText(lunch, exempt)).toBe("Isento");
    expect(otherPayment(lunch, family, 0, false)).toBeUndefined();
    expect(paymentText(lunch, family)).toBe("R$ 37 a pagar");
  });
  test("centavos não deixam sobra", () => {
    expect(balanceOf(lunch, paid(otherPayment(lunch, family, 36.9, true))).missing).toBe(0);
    expect(balanceOf(lunch, paid({ amount: 36.9 })).missing).toBe(0.1);
  });
  test("convidado que entra depois de pago, ou combinado, aparece como o que falta", () => {
    for (const payment of [{ amount: 25 }, { amount: 10, waived: 15 }]) {
      const e = {
        ...lunch,
        confirmations: [{ personId: "joana", tierId: "adulto", guests: [], payment }],
      };
      const joined = updateParticipation(e, "joana", now, family);
      expect(balanceOf(e, joined.confirmations[0]!).missing).toBe(12);
    }
  });
  test("recebido e falta receber somam o que aconteceu de verdade", () => {
    const e = {
      ...lunch,
      confirmations: [paid({ amount: 50 }), paid({ amount: 20 }), paid(undefined)],
    };
    expect(paymentTotals(e)).toEqual({ received: 70, missing: 54, contributors: 2 });
  });
});

describe("contribuição voluntária", () => {
  test("um toque marca que contribuiu; o valor é opcional e nunca falta nada", () => {
    expect(usualPayment(free, family)).toEqual({});
    expect(isUsual(free, paid({}))).toBe(true);
    expect(isUsual(free, paid(otherPayment(free, family, 30, false)))).toBe(false);
    expect(balanceOf(free, family).missing).toBe(0);
    expect([undefined, {}, { amount: 30 }].map((p) => paymentText(free, paid(p)))).toEqual([
      "",
      "Contribuição registrada",
      "Contribuição de R$ 30",
    ]);
  });
});

describe("observação", () => {
  const event = { ...lunch, confirmations: [family] };
  const line = { person: "joana", name: "Joana" };
  test("não depende do pagamento, e um não apaga o outro", () => {
    const noted = adjustLine(event, line, { note: " chega mais tarde " }, "cida", now);
    const both = adjustLine(noted, line, { payment: { amount: 20 } }, "cida", now);
    expect(both.confirmations[0]).toMatchObject({
      note: "chega mais tarde",
      payment: { amount: 20 },
    });
    const erased = adjustLine(both, line, { note: " " }, "cida", now);
    expect(erased.confirmations[0]!.note).toBeUndefined();
    expect(erased.confirmations[0]!.payment).toEqual({ amount: 20 });
  });
  test("depois do dia, o pagamento deixa registro; a observação não", () => {
    const after = new Date(event.date.getTime() + 2 * 86_400_000);
    const change = (c: Parameters<typeof adjustLine>[2]) =>
      adjustLine(event, line, c, "cida", after)
        .log.slice(event.log.length)
        .map((l) => l.text);
    expect(change({ payment: { amount: 20 } })).toEqual(["anotou R$ 20 de Joana"]);
    expect(change({ payment: { amount: 0, waived: 37 } })).toEqual(["isentou Joana"]);
    expect(change({ note: "trouxe o bolo" })).toEqual([]);
  });
});
