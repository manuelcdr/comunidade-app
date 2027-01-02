import { Coins, EllipsisVertical, StickyNote, UserMinus } from "lucide-react";
import { tierOf, tiersOf } from "@/domain/money";
import { balanceOf, isVoluntary } from "@/domain/payments";
import { listText } from "@/domain/text";
import type { CommunityEvent, Confirmation, Person } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { MarkButton } from "@/features/events/presence/MarkButton";
import { PaymentMark } from "@/features/events/presence/PaymentMark";
import { PersonRow } from "@/features/people/PersonRow";
import { presenceActions } from "@/store/actions/events";

/** What may be marked now: attendance only from the day of the event on. */
export interface Marking {
  attendance: boolean;
  payment: boolean;
}

/** What opens over the list, about one person. */
export type LineView = "payment" | "note" | "remove";

/**
 * A person of the list with their guests. The usual is one touch on the mark; everything else
 * stays in the menu, so the name has room.
 */
export function PresenceRow({
  event,
  person,
  confirmation: c,
  marking,
  removable,
  onOpen,
}: {
  event: CommunityEvent;
  person: Person;
  confirmation: Confirmation;
  marking: Marking;
  removable: boolean;
  onOpen: (view: LineView) => void;
}) {
  const severalPrices = tiersOf(event).length > 1;
  const label = (tierId?: string) => (severalPrices ? tierOf(event, tierId)?.label : undefined);

  const came = (name: string, on: boolean, guestId?: string) => (
    <MarkButton
      state={on ? "on" : "off"}
      label="Veio"
      spoken={`${name}: Veio`}
      onPress={() =>
        presenceActions.mark(event.id, { person: person.personId, guestId, name }, !on)
      }
    />
  );
  const payment = marking.payment && (
    <PaymentMark
      event={event}
      confirmation={c}
      name={person.name}
      onOpen={() => onOpen("payment")}
    />
  );

  // Each guest has a line only when there is something to mark in it.
  const guests =
    !marking.attendance && c.guests.length > 0 && `com ${listText(c.guests.map((g) => g.name))}`;
  const detail = [label(c.tierId), guests].filter(Boolean).join(", ");

  return (
    <li className="px-5 py-1.5">
      <div className="flex items-center gap-1">
        <PersonRow
          person={person}
          large
          chevron={false}
          detail={[detail, marking.payment && exception(event, c)].filter(Boolean).join(" · ")}
          className="min-h-11 px-0 hover:bg-transparent"
        />
        {marking.attendance ? came(person.name, Boolean(c.attended)) : payment}
        <div className="-mr-3">
          <AdminMenu
            icon={EllipsisVertical}
            label={`Opções de ${person.name}`}
            items={[
              marking.payment && {
                label: isVoluntary(event) ? "Anotar contribuição" : "Acertar outro valor",
                icon: Coins,
                onSelect: () => onOpen("payment"),
              },
              { label: "Observação", icon: StickyNote, onSelect: () => onOpen("note") },
              removable && {
                label: "Retirar da lista",
                icon: UserMinus,
                danger: true,
                onSelect: () => onOpen("remove"),
              },
            ]}
          />
        </div>
      </div>
      {marking.attendance && payment && <div className="-mt-1 pl-[3.25rem]">{payment}</div>}
      {c.note && (
        <button
          type="button"
          aria-label={`Observação de ${person.name}: ${c.note}`}
          onClick={() => onOpen("note")}
          className="ml-[3.25rem] flex min-h-11 items-center gap-2 rounded-lg text-left text-sm text-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <StickyNote aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 break-words italic">{c.note}</span>
        </button>
      )}
      {marking.attendance &&
        c.guests.map((g) => (
          <div
            key={g.id}
            className="ml-5 flex items-center gap-1 border-l-2 border-border pl-4 pr-9"
          >
            <p className="min-w-0 flex-1 pl-3 text-sm font-semibold">
              {g.name}
              <span className="font-normal text-muted-foreground">
                {" · "}
                {label(g.tierId) ?? "convidado"}
              </span>
            </p>
            {came(`${g.name} (com ${person.name})`, Boolean(g.attended), g.id)}
          </div>
        ))}
    </li>
  );
}

/** Why the amount is not the usual one, when the amount alone does not tell. */
function exception(event: CommunityEvent, c: Confirmation) {
  const { due, received, missing } = balanceOf(event, c);
  if (isVoluntary(event) || !c.payment || missing) return "";
  if (received > due) return "deu a mais";
  return c.payment.waived && received ? "combinado" : "";
}
