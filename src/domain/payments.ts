import { amountDue, formatMoney, roundMoney } from "@/domain/money";
import type { CommunityEvent, Confirmation, Payment } from "@/domain/types";

/**
 * Payments are kept by confirmation: whoever confirmed answers for their guests too. Nothing is
 * derived from a yes/no, so any amount fits, and the price may change or a guest may join later:
 * the difference simply shows up as missing.
 */
type Priced = Pick<CommunityEvent, "contribution">;

export const isVoluntary = (e: Priced) => e.contribution.kind === "voluntario";

/** Where a confirmation stands. In a voluntary event nothing is ever due or missing. */
export function balanceOf(e: Priced, c: Confirmation) {
  const due = amountDue(e, c);
  const received = c.payment?.amount ?? 0;
  const missing = Math.max(0, roundMoney(due - received - (c.payment?.waived ?? 0)));
  return { due, received, missing };
}

/** What a single touch records: all that is due or, in a voluntary event, just that it happened. */
export const usualPayment = (e: Priced, c: Confirmation): Payment =>
  isVoluntary(e) ? {} : { amount: amountDue(e, c) };

/** Recorded by a single touch, so another one may undo it without losing anything. */
export const isUsual = (e: Priced, c: Confirmation) =>
  Boolean(c.payment) &&
  !c.payment?.waived &&
  c.payment?.amount === (isVoluntary(e) ? undefined : amountDue(e, c));

/** Any other amount. `agreed`: what is missing will not be asked for. */
export function otherPayment(
  e: Priced,
  c: Confirmation,
  amount: number | undefined,
  agreed: boolean,
): Payment | undefined {
  if (isVoluntary(e)) return amount === undefined ? {} : { amount };
  const missing = roundMoney(amountDue(e, c) - (amount ?? 0));
  const waived = agreed && missing > 0 ? missing : 0;
  if (!amount && !waived) return undefined;
  return { amount: amount ?? 0, ...(waived > 0 && { waived }) };
}

export function paymentTotals(e: Pick<CommunityEvent, "contribution" | "confirmations">) {
  let received = 0;
  let missing = 0;
  let contributors = 0;
  for (const c of e.confirmations) {
    const balance = balanceOf(e, c);
    received += balance.received;
    missing += balance.missing;
    if (c.payment) contributors += 1;
  }
  return { received: roundMoney(received), missing: roundMoney(missing), contributors };
}

/** The own situation, as the person reads it on the card. Empty when there is nothing to say. */
export function paymentText(e: Priced, c: Confirmation): string {
  const { due, received, missing } = balanceOf(e, c);
  if (isVoluntary(e))
    return !c.payment
      ? ""
      : received
        ? `Contribuição de ${formatMoney(received)}`
        : "Contribuição registrada";
  if (!received) return missing ? `${formatMoney(missing)} a pagar` : due ? "Isento" : "";
  return missing
    ? `${formatMoney(received)} pago, faltam ${formatMoney(missing)}`
    : `${formatMoney(received)} pago`;
}

/** Trace of a change made after the day of the event. */
export function paymentTrace(e: Priced, payment: Payment | undefined, name: string): string {
  if (!payment)
    return isVoluntary(e) ? `retirou a contribuição de ${name}` : `marcou ${name} como a pagar`;
  if (payment.amount) return `anotou ${formatMoney(payment.amount)} de ${name}`;
  return isVoluntary(e) ? `anotou a contribuição de ${name}` : `isentou ${name}`;
}
