import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PriceTier } from "@/data/community";
import { newId } from "@/lib/event-rules";
import { parseMoney } from "@/lib/money";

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

/** One price for everyone, or one for each kind of participant. */
export function TierEditor({
  value,
  onChange,
}: {
  value: TierDraft[];
  onChange: (value: TierDraft[]) => void;
}) {
  const several = value.length > 1;
  const set = (id: string, patch: Partial<TierDraft>) =>
    onChange(value.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  return (
    <div className="space-y-2">
      {value.map((t, index) => (
        <div key={t.id} className="flex items-center gap-2">
          {several && (
            <Input
              aria-label={`Nome do valor ${index + 1}`}
              placeholder={["Adulto", "Criança", "Convidado"][index] ?? "Para quem"}
              maxLength={40}
              value={t.label}
              onChange={(e) => set(t.id, { label: e.target.value })}
              className="h-11 min-w-0 flex-1 rounded-xl bg-card text-base md:text-base"
            />
          )}
          <div className={several ? "relative w-28 shrink-0" : "relative flex-1"}>
            <span
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground"
            >
              R$
            </span>
            <Input
              aria-label={several ? `Valor de ${t.label || index + 1}` : "Valor por pessoa"}
              inputMode="decimal"
              placeholder="0,00"
              value={t.amount}
              onChange={(e) => set(t.id, { amount: e.target.value })}
              className="h-11 rounded-xl bg-card pl-10 text-base md:text-base"
            />
          </div>
          {several && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remover ${t.label || `valor ${index + 1}`}`}
              className="h-11 w-11 shrink-0 rounded-full text-muted-foreground"
              onClick={() => onChange(value.filter((x) => x.id !== t.id))}
            >
              <Trash2 aria-hidden className="h-4 w-4" />
            </Button>
          )}
        </div>
      ))}
      {!several && <p className="text-sm text-muted-foreground">Mesmo valor para todos.</p>}
      <Button
        type="button"
        variant="ghost"
        className="h-11 rounded-xl px-2 text-muted-foreground"
        onClick={() => onChange([...value, newTier()])}
      >
        <Plus aria-hidden className="h-4 w-4" />
        {several ? "Outro valor" : "Usar valores diferentes"}
      </Button>
    </div>
  );
}
