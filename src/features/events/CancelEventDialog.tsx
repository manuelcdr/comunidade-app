import { useState } from "react";
import { headcount } from "@/domain/events";
import type { CommunityEvent } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Textarea } from "@/components/ui/textarea";
import { useWords } from "@/store/hooks";

/** Canceling keeps the event in the agenda, with the reason, so nobody goes for nothing. */
export function CancelEventDialog({
  event,
  onConfirm,
  onClose,
}: {
  event: CommunityEvent;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  const w = useWords();
  const [reason, setReason] = useState("");
  const count = headcount(event);
  return (
    <Confirm
      open
      title={`Cancelar “${event.title}”?`}
      keep="Voltar"
      action={`Cancelar ${w.one}`}
      danger
      onCancel={onClose}
      onConfirm={() => onConfirm(reason)}
      body={
        <>
          <p>
            {w.O} {w.one} continua na agenda, marcad{w.o} como cancelad{w.o}
            {count > 0 &&
              `, para ${count === 1 ? "a pessoa que confirmou" : `as ${count} pessoas que confirmaram`}`}
            . Dá para reativar depois.
          </p>
          <label className="block pt-2 text-left text-sm font-bold text-foreground">
            Motivo <span className="font-normal text-muted-foreground">(aparece para todos)</span>
            <Textarea
              value={reason}
              maxLength={200}
              rows={3}
              placeholder="Ex.: previsão de chuva forte"
              onChange={(e) => setReason(e.target.value)}
              className="mt-1.5 rounded-xl bg-card text-base font-normal md:text-base"
            />
          </label>
        </>
      }
    />
  );
}
