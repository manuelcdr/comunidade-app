import { Ban, CalendarCheck, CheckCircle2, Eye, Hourglass, Lock, Users } from "lucide-react";
import { confirmationOf, hasStarted, isPast, presenceState } from "@/domain/events";
import { listText } from "@/domain/text";
import type { CommunityEvent } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { ConfirmedButton, type CancelStyle } from "@/features/events/card/ConfirmedButton";
import { StatusBanner } from "@/features/events/card/StatusBanner";
import { useApp, useWords } from "@/store/hooks";

/** The one thing to do in the card: confirm, give up, or understand why neither is possible. */
export function MainAction({
  event,
  canParticipate,
  cancelStyle,
  onConfirm,
  onCancel,
}: {
  event: CommunityEvent;
  canParticipate: boolean;
  cancelStyle: CancelStyle;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { viewer, now, groups } = useApp();
  const w = useWords();
  const state = presenceState(event, viewer, now);
  const mine = confirmationOf(event, viewer);
  if (state === "canceled")
    return (
      <>
        <StatusBanner icon={Ban} tone="bad">
          {w.One} cancelad{w.o}
        </StatusBanner>
        {event.cancelReason && (
          <p className="mt-2 text-center text-sm text-foreground/80">{event.cancelReason}</p>
        )}
      </>
    );
  if (isPast(event, now))
    return mine ? (
      <StatusBanner icon={CheckCircle2} tone="good">
        {mine.attended ? "Você participou" : "Você confirmou presença"}
      </StatusBanner>
    ) : (
      <StatusBanner icon={CalendarCheck}>
        {w.One} realizad{w.o}
      </StatusBanner>
    );
  if (state === "confirmed")
    return hasStarted(event, now) ? (
      <StatusBanner icon={CheckCircle2} tone="good">
        Presença confirmada
      </StatusBanner>
    ) : (
      <ConfirmedButton way={cancelStyle} onCancel={onCancel} />
    );
  if (!canParticipate)
    return (
      <StatusBanner icon={Eye}>
        Para participantes de{" "}
        {listText(event.audience.map((id) => groups[id]?.name ?? "outro grupo"))}
      </StatusBanner>
    );
  if (state === "paused") return <StatusBanner icon={Lock}>Confirmações fechadas</StatusBanner>;
  if (state === "full")
    return (
      <StatusBanner icon={Users}>
        {w.One} lotad{w.o}
      </StatusBanner>
    );
  if (state === "closed")
    return <StatusBanner icon={Hourglass}>Confirmações encerradas</StatusBanner>;
  return (
    <Button
      type="button"
      onClick={onConfirm}
      className="tap-target h-11 w-full gap-2.5 rounded-xl px-4 text-base font-bold active:scale-[0.98]"
    >
      <span
        aria-hidden
        className="h-5 w-5 shrink-0 rounded-md border-2 border-current opacity-90"
      />
      Confirmar presença
    </Button>
  );
}
