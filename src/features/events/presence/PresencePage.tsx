import { useMemo, useState } from "react";
import { History, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { momentLabel } from "@/domain/dates";
import { attendedCount, callIsOpen, headcount } from "@/domain/events";
import { formatMoney } from "@/domain/money";
import { balanceOf, isVoluntary, paymentTotals } from "@/domain/payments";
import { nameOf, toContact } from "@/domain/people";
import { eventPermissions } from "@/domain/permissions";
import { searchPresence } from "@/domain/presence-search";
import type { CommunityEvent, Person } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Disclosure } from "@/components/Disclosure";
import { SearchField } from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { NoteSheet } from "@/features/events/presence/NoteSheet";
import { PaymentSheet } from "@/features/events/presence/PaymentSheet";
import { PresenceRow, type LineView, type Marking } from "@/features/events/presence/PresenceRow";
import { PersonRow } from "@/features/people/PersonRow";
import { InnerPage, PageGate } from "@/features/shell/InnerPage";
import { presenceActions } from "@/store/actions/events";
import { useApp, useRules } from "@/store/hooks";

/** At the bottom, so it does not cover the search while several people are included. */
const notify = (text: string) => toast(text, { position: "bottom-center" });

/** Who confirmed, who came and what was received. Everything is saved at once, as in a paper list. */
export function PresencePage({ id }: { id: string }) {
  const event = useApp().events.find((e) => e.id === id);
  const ctx = useRules();
  const allowed = Boolean(
    event && event.status !== "canceled" && eventPermissions(event, ctx).manages,
  );
  return (
    <PageGate parent="/encontros" title="Gerenciar presença" allowed={allowed}>
      {event && <Presence event={event} />}
    </PageGate>
  );
}

function Presence({ event }: { event: CommunityEvent }) {
  const { people, now } = useApp();
  const perms = eventPermissions(event, useRules());
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<{ view: LineView; person: Person } | null>(null);
  const close = () => setOpen(null);

  const calls = perms.canPresence && perms.controls.attendance;
  const marking: Marking = {
    attendance: calls && callIsOpen(event, now),
    payment: perms.canPayment,
  };
  const { listed, others } = useMemo(
    () => searchPresence(event, people, search),
    [event, people, search],
  );
  // Whoever only takes care of payments does not change the list.
  const addable = perms.canPresence ? others : [];
  const current = open && event.confirmations.find((c) => c.personId === open.person.personId);
  const line = open && current && { event, person: open.person, confirmation: current };
  const received = current ? balanceOf(event, current).received : 0;
  const searching = search.trim() !== "";

  return (
    <InnerPage
      parent="/encontros"
      eyebrow={event.title}
      title={perms.canPresence ? "Gerenciar presença" : "Pagamentos"}
      top={
        <SearchField
          label={perms.canPresence ? "Buscar ou incluir pessoa" : "Buscar na lista"}
          value={search}
          onChange={setSearch}
          className="mx-5 mb-3"
        />
      }
    >
      <Summary event={event} marking={marking} calls={calls} />
      <div className="flex-1 pb-8">
        {listed.length + addable.length === 0 && (
          <p role="status" className="px-5 py-5 text-sm text-muted-foreground">
            {searching
              ? "Ninguém encontrado."
              : `Ninguém confirmou ainda.${perms.canPresence ? " Busque alguém para incluir." : ""}`}
          </p>
        )}
        {searching && listed.length > 0 && <ListTitle>Na lista</ListTitle>}
        <ul className="divide-y divide-border/70">
          {listed.map(({ person, confirmation }) => (
            <PresenceRow
              key={person.personId}
              event={event}
              person={person}
              confirmation={confirmation}
              marking={marking}
              removable={perms.canPresence}
              onOpen={(view) => setOpen({ view, person })}
            />
          ))}
        </ul>
        {addable.length > 0 && (
          <>
            <ListTitle>Fora da lista</ListTitle>
            <ul className="divide-y divide-border/70">
              {addable.map((person) => (
                <li key={person.personId} className="flex items-center gap-2 px-5 py-1.5">
                  <PersonRow
                    person={person}
                    large
                    chevron={false}
                    detail={person.role}
                    className="min-h-11 px-0 hover:bg-transparent"
                  />
                  <AddButton event={event} person={person} />
                </li>
              ))}
            </ul>
          </>
        )}
        {event.log.length > 0 && perms.canPresence && !searching && (
          <Disclosure icon={History} label={`Mudanças registradas · ${event.log.length}`}>
            <ul className="space-y-2">
              {[...event.log].reverse().map((l) => (
                <li key={l.id} className="text-sm text-muted-foreground">
                  <span className="font-bold text-foreground/80">{nameOf(people, l.by)}</span>{" "}
                  {l.text} · {momentLabel(l.at)}
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
      </div>
      {line && open.view === "payment" && <PaymentSheet {...line} onClose={close} />}
      {line && open.view === "note" && <NoteSheet {...line} onClose={close} />}
      <Confirm
        open={open?.view === "remove"}
        title={`Retirar ${open?.person.name ?? ""} da lista?`}
        body={`A presença é cancelada, junto com os convidados dessa pessoa${
          marking.payment && received ? ` e a anotação de que pagou ${formatMoney(received)}` : ""
        }. A mudança fica registrada com o seu nome.`}
        action="Retirar"
        danger
        onCancel={close}
        onConfirm={() => {
          presenceActions.remove(event.id, open!.person);
          close();
          notify(`${open!.person.name} saiu da lista`);
        }}
      />
    </InnerPage>
  );
}

function AddButton({ event, person }: { event: CommunityEvent; person: Person }) {
  return (
    <Button
      type="button"
      variant="secondary"
      aria-label={`Incluir ${person.name}`}
      className="h-11 shrink-0 rounded-full px-4 font-bold"
      // The keyboard stays open, ready for the next name.
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        presenceActions.include(event.id, [toContact(person)]);
        const full = event.capacity != null && headcount(event) >= event.capacity;
        notify(
          `${person.name} entrou na lista${full ? ". Há mais gente do que a capacidade." : ""}`,
        );
      }}
    >
      <UserPlus aria-hidden className="h-4 w-4" />
      Incluir
    </Button>
  );
}

/** The numbers of the event. They give their place to the results while someone is typing. */
function Summary({
  event,
  marking,
  calls,
}: {
  event: CommunityEvent;
  marking: Marking;
  /** Attendance will be marked in this event. */
  calls: boolean;
}) {
  const money = paymentTotals(event);
  const voluntary = isVoluntary(event);
  const total = headcount(event);
  return (
    <div className="border-b border-border/70 px-5 py-4 typing:hidden">
      <dl className="flex flex-wrap gap-x-4 gap-y-2">
        <Figure
          label="Confirmados"
          value={event.capacity != null ? `${total}/${event.capacity}` : `${total}`}
        />
        {marking.attendance && <Figure label="Vieram" value={`${attendedCount(event)}`} />}
        {marking.payment && voluntary && (
          <Figure label="Contribuíram" value={`${money.contributors}`} />
        )}
        {marking.payment && <Figure label="Recebido" value={formatMoney(money.received)} />}
        {marking.payment && !voluntary && (
          <Figure label="Falta receber" value={formatMoney(money.missing)} />
        )}
      </dl>
      {event.capacity != null && total > event.capacity && (
        <p className="mt-2 text-sm font-semibold text-destructive">
          Há mais gente do que a capacidade.
        </p>
      )}
      {calls && !marking.attendance && (
        <p className="mt-2 text-sm text-muted-foreground">No dia, você marca aqui quem veio.</p>
      )}
    </div>
  );
}

const ListTitle = ({ children }: { children: string }) => (
  <h2 className="px-5 pt-4 text-sm font-bold text-muted-foreground">{children}</h2>
);

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
      <dd className="font-display text-xl font-semibold leading-tight" aria-live="polite">
        {value}
      </dd>
    </div>
  );
}
