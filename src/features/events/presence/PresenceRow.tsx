import { X } from "lucide-react";
import type { LineChange } from "@/domain/events";
import { formatMoney, tierOf, tiersOf } from "@/domain/money";
import type { CommunityEvent, Confirmation, Guest, Person } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { MarkButton } from "@/features/events/presence/MarkButton";
import { PersonRow } from "@/features/people/PersonRow";
import { cn } from "@/lib/utils";
import { presenceActions } from "@/store/actions/events";

/** What may be marked now: attendance only from the day of the event on. */
export interface Marking {
  attendance: boolean;
  payment: boolean;
}

/** A person of the list with their guests, and the marks of each one. */
export function PresenceRow({
  event,
  person,
  confirmation: c,
  marking,
  onRemove,
}: {
  event: CommunityEvent;
  person: Person;
  confirmation: Confirmation;
  marking: Marking;
  onRemove?: (() => void) | undefined;
}) {
  const severalPrices = tiersOf(event).length > 1;
  /** A single mark fits beside the name, which keeps a long roll call short. */
  const inline = !(marking.attendance && marking.payment);

  const marks = (line: Confirmation | Guest, name: string, guestId?: string) => {
    if (!marking.attendance && !marking.payment) return null;
    const mark = (change: LineChange) =>
      presenceActions.mark(event.id, { person: person.personId, guestId, name }, change);
    const price = tierOf(event, line.tierId);
    return (
      <div className="flex flex-wrap gap-2">
        {marking.attendance && (
          <MarkButton
            name={name}
            on={Boolean(line.attended)}
            label="Veio"
            onLabel="Veio"
            onToggle={() => mark({ attended: !line.attended })}
          />
        )}
        {marking.payment && price && (
          <MarkButton
            money
            name={name}
            on={Boolean(line.paid)}
            label={`${formatMoney(price.amount)} a pagar`}
            onLabel={`${formatMoney(price.amount)} pago`}
            onToggle={() => mark({ paid: !line.paid })}
          />
        )}
      </div>
    );
  };

  return (
    <li className="space-y-2 px-5 py-3">
      <div className="flex items-center gap-2">
        <PersonRow
          person={person}
          large
          chevron={false}
          detail={severalPrices && tierOf(event, c.tierId)?.label}
          className="min-h-11 px-0 hover:bg-transparent"
        />
        {inline && marks(c, person.name)}
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="-mr-2 h-11 w-11 shrink-0 rounded-full text-muted-foreground"
            aria-label={`Retirar ${person.name}`}
            onClick={onRemove}
          >
            <X aria-hidden className="h-4 w-4" />
          </Button>
        )}
      </div>
      {!inline && <div className="pl-[3.25rem]">{marks(c, person.name)}</div>}
      {c.guests.map((g) => (
        <div
          key={g.id}
          className={cn(
            "ml-5 border-l-2 border-border pl-4",
            inline ? "flex items-center gap-2 pr-11" : "space-y-2",
          )}
        >
          <p className="min-w-0 flex-1 pl-3 text-sm font-semibold">
            {g.name}
            <span className="font-normal text-muted-foreground">
              {" · "}
              {severalPrices ? tierOf(event, g.tierId)?.label : "convidado"}
            </span>
          </p>
          <div className={inline ? "shrink-0" : "pl-3"}>
            {marks(g, `${g.name} (com ${person.name})`, g.id)}
          </div>
        </div>
      ))}
    </li>
  );
}
