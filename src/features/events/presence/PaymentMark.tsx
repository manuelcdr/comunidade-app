import { formatMoney } from "@/domain/money";
import { balanceOf, isUsual, isVoluntary, paymentText, usualPayment } from "@/domain/payments";
import type { CommunityEvent, Confirmation } from "@/domain/types";
import { MarkButton } from "@/features/events/presence/MarkButton";
import { presenceActions } from "@/store/actions/events";

/**
 * One mark for the person and their guests. A touch records the usual amount, and another one
 * undoes it. An exception was written by someone: touching it opens it, never erases it.
 */
export function PaymentMark({
  event,
  confirmation: c,
  name,
  onOpen,
}: {
  event: CommunityEvent;
  confirmation: Confirmation;
  name: string;
  onOpen: () => void;
}) {
  const { due, received, missing } = balanceOf(event, c);
  const voluntary = isVoluntary(event);
  if (!voluntary && !due && !c.payment) return null;

  const usual = isUsual(event, c);
  const opens = Boolean(c.payment) && !usual;
  const amount = formatMoney(received);
  const label = !c.payment
    ? voluntary
      ? "Contribuiu"
      : formatMoney(due)
    : missing
      ? `${amount} de ${formatMoney(due).replace("R$ ", "")}`
      : received
        ? amount
        : voluntary
          ? "Contribuiu"
          : "Isento";
  return (
    <MarkButton
      state={!c.payment ? "off" : missing ? "partial" : "on"}
      label={label}
      spoken={`${name}: ${paymentText(event, c) || "marcar que contribuiu"}`}
      opens={opens}
      onPress={() =>
        opens
          ? onOpen()
          : presenceActions.adjust(
              event.id,
              { person: c.personId, name },
              { payment: usual ? undefined : usualPayment(event, c) },
            )
      }
    />
  );
}
