import { newId } from "@/domain/ids";
import { parseMoney } from "@/domain/money";
import type { PriceTier } from "@/domain/types";

/** Tier while it is being typed: the amount stays as text until saving. */
export interface TierDraft {
  id: string;
  label: string;
  amount: string;
}

export const toDraft = (t: PriceTier): TierDraft => ({
  id: t.id,
  label: t.label,
  amount: String(t.amount).replace(".", ","),
});

export const newTier = (label = ""): TierDraft => ({ id: newId("faixa"), label, amount: "" });

/** Finished tiers, or the message explaining what is missing. */
export function readTiers(drafts: TierDraft[]): { tiers: PriceTier[] } | { error: string } {
  const tiers: PriceTier[] = [];
  for (const d of drafts) {
    const amount = parseMoney(d.amount);
    if (amount === null || amount === 0) return { error: "Informe o valor em reais." };
    if (drafts.length > 1 && !d.label.trim())
      return { error: "Dê um nome para cada valor, como Adulto ou Criança." };
    tiers.push({ id: d.id, label: d.label.trim(), amount });
  }
  return { tiers };
}
