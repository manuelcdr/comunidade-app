import { useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { acceptsMore, confirmationOf, seatsLeft } from "@/domain/events";
import { newId } from "@/domain/ids";
import {
  amountDue,
  formatMoney,
  guestTierOf,
  memberTiersOf,
  tierOf,
  tiersOf,
} from "@/domain/money";
import type { CommunityEvent, Guest } from "@/domain/types";
import { ErrorText } from "@/components/ErrorText";
import { fieldLabel } from "@/components/field-styles";
import { FormSheet } from "@/components/FormSheet";
import { OptionCard } from "@/components/OptionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useWords } from "@/store/hooks";

/** The person's own participation: price tier and guests. Also used to confirm when there is a choice. */
export function MyPresenceSheet({
  event,
  viewer,
  now,
  guestLimit,
  onSave,
  onClose,
}: {
  event: CommunityEvent;
  viewer: string;
  now: Date;
  /** 0 when the event does not take guests. */
  guestLimit: number;
  onSave: (choice: { tierId?: string | undefined; guests: Guest[] }) => void;
  onClose: () => void;
}) {
  const w = useWords();
  const current = confirmationOf(event, viewer);
  const tiers = tiersOf(event);
  const [initial] = useState(() => ({
    tierId: current ? tierOf(event, current.tierId)?.id : memberTiersOf(event)[0]?.id,
    guests: current?.guests ?? [],
  }));
  const [tierId, setTierId] = useState(initial.tierId);
  const [guests, setGuests] = useState<Guest[]>(initial.guests);
  const own = memberTiersOf(event);
  // Someone of the staff may have registered this person with the guest price.
  const choices = tiers.filter((t) => own.includes(t) || t.id === initial.tierId);
  const [tried, setTried] = useState(false);
  const setGuest = (id: string, patch: Partial<Guest>) =>
    setGuests((list) => list.map((g) => (g.id === id ? { ...g, ...patch } : g)));

  const seats = seatsLeft(event) - (current ? 0 : 1) - (guests.length - initial.guests.length);
  const canAdd = guests.length < guestLimit && seats > 0 && acceptsMore(event, now);
  const missing = guests.some((g) => !g.name.trim());
  const total = amountDue(event, { personId: viewer, tierId, guests });
  const showGuests = guestLimit > 0 || guests.length > 0;

  return (
    <FormSheet
      title={current ? "Minha participação" : "Confirmar presença"}
      eyebrow={event.title}
      dirty={JSON.stringify({ tierId, guests }) !== JSON.stringify(initial)}
      fresh={!current}
      submitLabel={current ? "Salvar" : "Confirmar presença"}
      onClose={onClose}
      onSubmit={() => {
        if (missing) {
          setTried(true);
          return;
        }
        onSave({ tierId, guests: guests.map((g) => ({ ...g, name: g.name.trim() })) });
        onClose();
      }}
    >
      {choices.length > 1 && (
        <fieldset className="space-y-2">
          <legend className={cn(fieldLabel, "mb-1.5")}>Seu valor</legend>
          {choices.map((t) => (
            <OptionCard
              key={t.id}
              on={tierId === t.id}
              title={
                <span className="flex justify-between gap-3">
                  <span>{t.label}</span>
                  <span>{formatMoney(t.amount)}</span>
                </span>
              }
              onSelect={() => setTierId(t.id)}
            />
          ))}
        </fieldset>
      )}

      {showGuests && (
        <section className="space-y-3" aria-labelledby="guests-heading">
          <div>
            <h3 id="guests-heading" className="text-sm font-bold">
              Convidados
            </h3>
            <p className="text-sm text-muted-foreground">
              {guestLimit > 0
                ? `Você pode levar até ${guestLimit} ${guestLimit === 1 ? "pessoa" : "pessoas"} que não ${guestLimit === 1 ? "está" : "estão"} no app.`
                : `${w.One} sem novos convidados.`}
            </p>
          </div>
          {guests.map((g, index) => (
            <div
              key={g.id}
              className="space-y-2 rounded-2xl border border-border bg-card p-3 animate-in fade-in slide-in-from-top-1 duration-200"
            >
              <div className="flex items-end gap-1">
                <label className={cn(fieldLabel, "min-w-0 flex-1")}>
                  Nome do convidado {guests.length > 1 ? index + 1 : ""}
                  <Input
                    value={g.name}
                    maxLength={60}
                    autoComplete="off"
                    aria-invalid={tried && !g.name.trim()}
                    onChange={(e) => setGuest(g.id, { name: e.target.value })}
                    className="mt-1.5 h-11 rounded-xl bg-background text-base font-normal md:text-base"
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 shrink-0 rounded-full text-muted-foreground"
                  aria-label={`Retirar ${g.name || "convidado"}`}
                  onClick={() => setGuests((list) => list.filter((x) => x.id !== g.id))}
                >
                  <Trash2 aria-hidden className="h-4 w-4" />
                </Button>
              </div>
              {tried && !g.name.trim() && (
                <ErrorText>Escreva o nome ou retire o convidado.</ErrorText>
              )}
              {tiers.length > 1 && (
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Valor">
                  {tiers.map((t) => {
                    const on = tierOf(event, g.tierId)?.id === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setGuest(g.id, { tierId: t.id })}
                        className={cn(
                          "min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          on
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background",
                        )}
                      >
                        {t.label} · {formatMoney(t.amount)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {guestLimit > 0 && (
            <Button
              type="button"
              variant="secondary"
              className="h-11 w-full rounded-xl font-bold"
              disabled={!canAdd}
              onClick={() =>
                setGuests((list) => [
                  ...list,
                  { id: newId("convidado"), name: "", tierId: guestTierOf(event)?.id },
                ])
              }
            >
              <UserPlus aria-hidden className="h-4 w-4" />
              Adicionar convidado
            </Button>
          )}
          {!canAdd && guestLimit > guests.length && (
            <p className="text-sm text-muted-foreground">
              {seats <= 0 ? "Não há mais vagas." : "As confirmações já se encerraram."}
            </p>
          )}
        </section>
      )}

      {tiers.length > 0 && (
        <p className="flex items-baseline justify-between border-t border-border pt-4">
          <span className="text-sm font-bold">Total</span>
          <span className="font-display text-2xl font-semibold" aria-live="polite">
            {formatMoney(total)}
          </span>
        </p>
      )}
    </FormSheet>
  );
}
