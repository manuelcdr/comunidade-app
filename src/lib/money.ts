import type { CommunityEvent, Confirmation, PriceTier } from "@/data/community";

const whole = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
const cents = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatMoney = (value: number) =>
  (Number.isInteger(value) ? whole : cents).format(value).replace(/\u00a0/g, " ");

/** "25", "25,50", "R$ 1.250,00" → number; null when it is not a valid amount. */
export function parseMoney(text: string): number | null {
  const clean = text.replace(/[^\d.,]/g, "");
  if (!clean) return null;
  const value = Number(
    clean.includes(",") || /\.\d{3}$/.test(clean)
      ? clean.replace(/\./g, "").replace(",", ".")
      : clean,
  );
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) / 100 : null;
}

export const tiersOf = (e: Pick<CommunityEvent, "contribution">): PriceTier[] =>
  e.contribution.kind === "valor" ? e.contribution.tiers : [];

/** A tier removed later falls back to the first one, so nobody is left without a price. */
export const tierOf = (e: Pick<CommunityEvent, "contribution">, id?: string) => {
  const tiers = tiersOf(e);
  return tiers.find((t) => t.id === id) ?? tiers[0];
};

export const tierText = (tier: PriceTier, only: boolean) =>
  only && !tier.label
    ? `${formatMoney(tier.amount)} por pessoa`
    : `${tier.label || "Por pessoa"} ${formatMoney(tier.amount)}`;

/** Amount owed by a person together with their guests. */
export const amountDue = (e: Pick<CommunityEvent, "contribution">, c: Confirmation) =>
  [c.tierId, ...c.guests.map((g) => g.tierId)].reduce(
    (sum, id) => sum + (tierOf(e, id)?.amount ?? 0),
    0,
  );

export function paymentTotals(e: Pick<CommunityEvent, "contribution" | "confirmations">) {
  let expected = 0;
  let received = 0;
  for (const c of e.confirmations)
    for (const line of [c, ...c.guests]) {
      const amount = tierOf(e, line.tierId)?.amount ?? 0;
      expected += amount;
      if (line.paid) received += amount;
    }
  return { expected, received };
}

const forGuests = (t: PriceTier) => /convidad|visitante/i.test(t.label);

/** Suggested tier for a guest: the one named after guests, otherwise the first. */
export const guestTierOf = (e: Pick<CommunityEvent, "contribution">) => {
  const tiers = tiersOf(e);
  return tiers.find(forGuests) ?? tiers[0];
};

/** Prices a member may choose for themself: the guest one is left out, unless it is the only kind. */
export const memberTiersOf = (e: Pick<CommunityEvent, "contribution">) => {
  const own = tiersOf(e).filter((t) => !forGuests(t));
  return own.length ? own : tiersOf(e);
};
