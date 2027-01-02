import { useState } from "react";
import { formatMoney, moneyText, parseMoney, roundMoney, tierOf } from "@/domain/money";
import { balanceOf, isVoluntary, otherPayment } from "@/domain/payments";
import type { CommunityEvent, Confirmation, LineAdjustment, Person } from "@/domain/types";
import { fieldLabel } from "@/components/field-styles";
import { FormSheet } from "@/components/FormSheet";
import { MoneyInput } from "@/components/MoneyInput";
import { OptionCard } from "@/components/OptionCard";
import { Button } from "@/components/ui/button";
import { NoteField } from "@/features/events/presence/NoteSheet";
import { presenceActions } from "@/store/actions/events";

/** The exception: another amount, more or less than expected, and what was agreed about the rest. */
export function PaymentSheet({
  event,
  person,
  confirmation: c,
  onClose,
}: {
  event: CommunityEvent;
  person: Person;
  confirmation: Confirmation;
  onClose: () => void;
}) {
  const voluntary = isVoluntary(event);
  const { due, missing: missingNow } = balanceOf(event, c);
  const [initial] = useState({
    text: c.payment?.amount ? moneyText(c.payment.amount) : "",
    agreed: Boolean(c.payment?.waived) && !missingNow,
    note: c.note ?? "",
  });
  const [text, setText] = useState(initial.text);
  const [agreed, setAgreed] = useState(initial.agreed);
  const [note, setNote] = useState(initial.note);
  const [error, setError] = useState("");

  const amount = parseMoney(text) ?? undefined;
  const difference = roundMoney(due - (amount ?? 0));
  const parts = [c, ...c.guests].map((line) => tierOf(event, line.tierId));

  const save = (change: LineAdjustment) => {
    presenceActions.adjust(event.id, { person: person.personId, name: person.name }, change);
    onClose();
  };

  return (
    <FormSheet
      compact
      eyebrow={person.name}
      title={voluntary ? "Anotar contribuição" : "Acertar outro valor"}
      {...(!voluntary && {
        description: `Previsto: ${formatMoney(due)}${
          c.guests.length
            ? ` (${parts.map((t) => `${t?.label || "Por pessoa"} ${formatMoney(t?.amount ?? 0)}`).join(" + ")})`
            : ""
        }`,
      })}
      dirty={text !== initial.text || agreed !== initial.agreed || note.trim() !== initial.note}
      fresh={voluntary && !c.payment}
      submitLabel="Salvar"
      error={error}
      onClose={onClose}
      onSubmit={() => {
        if (text.trim() && amount === undefined) return setError("Confira o valor.");
        if (voluntary && amount === 0)
          return setError("Escreva um valor maior que zero ou deixe em branco.");
        save({ payment: otherPayment(event, c, amount, agreed), note });
      }}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="payment-amount" className={fieldLabel}>
            Quanto recebeu
          </label>
          {!voluntary && difference > 0 && (
            <Button
              type="button"
              variant="ghost"
              className="-my-2 -mr-2 h-11 rounded-xl px-2 font-bold text-primary"
              onClick={() => setText(moneyText(due))}
            >
              Tudo ({formatMoney(due)})
            </Button>
          )}
        </div>
        <MoneyInput
          id="payment-amount"
          value={text}
          maxLength={12}
          className="mt-1.5"
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
        />
        {voluntary && (
          <p className="mt-1.5 text-sm text-muted-foreground">
            Pode ficar em branco: marca só que contribuiu.
          </p>
        )}
        {!voluntary && difference < 0 && (
          <p className="mt-1.5 text-sm text-muted-foreground">
            {formatMoney(-difference)} a mais que o previsto.
          </p>
        )}
      </div>
      {!voluntary && difference > 0 && (
        <fieldset className="space-y-2" role="radiogroup" aria-labelledby="payment-rest">
          <legend id="payment-rest" className={`${fieldLabel} mb-1.5`}>
            E os {formatMoney(difference)} que faltam?
          </legend>
          <OptionCard
            on={!agreed}
            title="Vai pagar depois"
            help="Continua em “Falta receber”."
            onSelect={() => setAgreed(false)}
          />
          <OptionCard
            on={agreed}
            title={amount ? "Ficou combinado assim" : "Não vai pagar"}
            help={amount ? "Conta como acertado." : "Ficou combinado: aparece como isento."}
            onSelect={() => setAgreed(true)}
          />
        </fieldset>
      )}
      <NoteField
        label="Observação"
        value={note}
        onChange={setNote}
        placeholder="Ex.: trouxe a sobremesa"
      />
      {c.payment && (
        <Button
          type="button"
          variant="ghost"
          className="h-11 w-full rounded-xl font-bold text-muted-foreground"
          onClick={() => save({ payment: undefined })}
        >
          {voluntary ? "Não contribuiu" : "Desfazer pagamento"}
        </Button>
      )}
    </FormSheet>
  );
}
