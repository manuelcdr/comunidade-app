import { UserPlus } from "lucide-react";
import { amountDue, formatMoney, tierOf, tiersOf } from "@/domain/money";
import { countText } from "@/domain/text";
import type { CommunityEvent, Confirmation } from "@/domain/types";
import { Button } from "@/components/ui/button";

/** One line under the main button: guests and amount. Same height before and after confirming. */
export function MyPart({
  event,
  mine,
  open,
  editable,
  guestLimit,
  payment,
  onAdjust,
}: {
  event: CommunityEvent;
  mine: Confirmation | undefined;
  /** The person may still confirm. */
  open: boolean;
  /** The person may still change what was confirmed. */
  editable: boolean;
  /** 0 when the event does not take guests. */
  guestLimit: number;
  payment: boolean;
  onAdjust: () => void;
}) {
  const tiers = tiersOf(event);
  if (open && guestLimit > 0)
    return (
      <p className="flex min-h-11 items-center justify-center text-sm text-muted-foreground">
        Você pode levar até {countText(guestLimit, "convidado", "convidados")}
      </p>
    );
  if (!mine || (!tiers.length && !guestLimit && !mine.guests.length)) return null;

  const people = [
    tiers.length > 1 && tierOf(event, mine.tierId)?.label,
    mine.guests.length > 0 && countText(mine.guests.length, "convidado", "convidados"),
  ].filter(Boolean);
  const due = amountDue(event, mine);
  const settled = mine.paid && mine.guests.every((g) => g.paid);
  const money = tiers.length
    ? payment
      ? settled
        ? `${formatMoney(due)} pago`
        : `${formatMoney(due)} a pagar`
      : formatMoney(due)
    : "";
  const text = [people.join(" + "), money].filter(Boolean).join(" · ");
  const canAdjust = editable && (tiers.length > 1 || guestLimit > 0 || mine.guests.length > 0);

  if (!canAdjust)
    return text ? (
      <p className="flex min-h-11 items-center justify-center text-center text-sm font-semibold text-foreground/80">
        {text}
      </p>
    ) : null;
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onAdjust}
      className="h-auto min-h-11 w-full gap-2 whitespace-normal rounded-xl px-2 py-1 text-sm font-semibold text-foreground/80 hover:bg-secondary/60"
    >
      {!mine.guests.length && guestLimit > 0 && tiers.length < 2 ? (
        <>
          <UserPlus aria-hidden className="h-4 w-4 text-muted-foreground" />
          {[text, "Levar convidado"].filter(Boolean).join(" · ")}
        </>
      ) : (
        <>
          <span>{text}</span>
          <span className="font-bold text-primary">Mudar</span>
        </>
      )}
    </Button>
  );
}
