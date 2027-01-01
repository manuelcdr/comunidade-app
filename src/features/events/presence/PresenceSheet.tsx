import { useMemo, useState } from "react";
import { History, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { momentLabel } from "@/domain/dates";
import { attendedCount, callIsOpen, headcount } from "@/domain/events";
import { formatMoney, paymentTotals } from "@/domain/money";
import { findPerson, nameOf } from "@/domain/people";
import { eventPermissions } from "@/domain/permissions";
import { byName, plain } from "@/domain/text";
import type { CommunityEvent, EventContact, Person } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Disclosure } from "@/components/Disclosure";
import { SearchField } from "@/components/SearchField";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { PresenceRow } from "@/features/events/presence/PresenceRow";
import { PeoplePicker } from "@/features/people/PeoplePicker";
import { cn } from "@/lib/utils";
import { presenceActions } from "@/store/actions/events";
import { useApp, useRules } from "@/store/hooks";

/** Who confirmed, who came and who paid. Everything is saved at once, as in a paper list. */
export function PresenceSheet({ event, onClose }: { event: CommunityEvent; onClose: () => void }) {
  const { people, now } = useApp();
  const perms = eventPermissions(event, useRules());
  const [search, setSearch] = useState("");
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<EventContact[]>([]);
  const [removing, setRemoving] = useState<Person | null>(null);

  const calls = perms.canPresence && perms.controls.attendance;
  const marking = { attendance: calls && callIsOpen(event, now), payment: perms.canPayment };
  const money = paymentTotals(event);
  const total = headcount(event);
  const over = event.capacity != null && total > event.capacity;

  const rows = useMemo(
    () =>
      event.confirmations
        .flatMap((c) => {
          const person = findPerson(people, c.personId);
          return person ? [{ c, person }] : [];
        })
        .filter(({ person, c }) =>
          [person.name, person.nickname ?? "", ...c.guests.map((g) => g.name)].some((name) =>
            plain(name).includes(plain(search)),
          ),
        )
        .sort((a, b) => byName(a.person, b.person)),
    [event.confirmations, people, search],
  );

  const absent = people.filter(
    (p) => p.active && !event.confirmations.some((c) => c.personId === p.personId),
  );

  return (
    <>
      <Drawer open onOpenChange={(open) => !open && !removing && onClose()} autoFocus={false}>
        <DrawerContent className="mx-auto h-[94dvh] max-h-[94dvh] max-w-xl">
          {picking ? (
            <>
              <DrawerTitle className="sr-only">Incluir pessoas</DrawerTitle>
              <DrawerDescription className="sr-only">
                Pessoas que ainda não confirmaram
              </DrawerDescription>
              <PeoplePicker
                people={absent}
                selected={picked}
                onChange={setPicked}
                title="Incluir pessoas"
                subtitle={event.title}
                backLabel="Voltar à lista"
                emptyText="Todas as pessoas já estão na lista."
                onBack={() => setPicking(false)}
                onDone={() => {
                  if (picked.length) {
                    presenceActions.include(event.id, picked);
                    toast(
                      picked.length === 1
                        ? `${picked[0]!.name} entrou na lista`
                        : `${picked.length} pessoas entraram na lista`,
                    );
                  }
                  setPicking(false);
                }}
              />
            </>
          ) : (
            <>
              <div className="shrink-0 px-5 pb-3 pt-3 typing:hidden">
                <p className="truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  {event.title}
                </p>
                <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
                  {perms.canPresence ? "Gerenciar presença" : "Pagamentos"}
                </DrawerTitle>
                <DrawerDescription className="sr-only">
                  Lista de quem confirmou presença
                </DrawerDescription>
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                  <Figure
                    label="Confirmados"
                    value={event.capacity != null ? `${total}/${event.capacity}` : `${total}`}
                  />
                  {marking.attendance && (
                    <Figure label="Vieram" value={`${attendedCount(event)}`} />
                  )}
                  {marking.payment && (
                    <Figure
                      label="Recebido"
                      value={`${formatMoney(money.received)} de ${formatMoney(money.expected)}`}
                    />
                  )}
                </dl>
                {over && (
                  <p className="mt-2 text-sm font-semibold text-destructive">
                    Há mais gente do que a capacidade.
                  </p>
                )}
                {calls && !marking.attendance && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    No dia, você marca aqui quem veio. Por enquanto, dá para incluir ou retirar
                    pessoas.
                  </p>
                )}
              </div>
              <SearchField
                label="Buscar na lista"
                value={search}
                onChange={setSearch}
                className="mx-5 mb-3"
              />
              <div
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-border"
                data-vaul-no-drag
              >
                {rows.length === 0 && (
                  <p role="status" className="p-5 text-sm text-muted-foreground">
                    {search ? "Ninguém com esse nome na lista." : "Ninguém confirmou ainda."}
                  </p>
                )}
                <ul className="divide-y divide-border/70">
                  {rows.map(({ c, person }) => (
                    <PresenceRow
                      key={c.personId}
                      event={event}
                      person={person}
                      confirmation={c}
                      marking={marking}
                      onRemove={perms.canPresence ? () => setRemoving(person) : undefined}
                    />
                  ))}
                </ul>
                {event.log.length > 0 && perms.canPresence && (
                  <Disclosure icon={History} label={`Mudanças registradas · ${event.log.length}`}>
                    <ul className="space-y-2">
                      {[...event.log].reverse().map((l) => (
                        <li key={l.id} className="text-sm text-muted-foreground">
                          <span className="font-bold text-foreground/80">
                            {nameOf(people, l.by)}
                          </span>{" "}
                          {l.text} · {momentLabel(l.at)}
                        </li>
                      ))}
                    </ul>
                  </Disclosure>
                )}
              </div>
              <SheetFooter aside>
                <div className={cn("grid gap-2", perms.canPresence && "grid-cols-2")}>
                  {perms.canPresence && (
                    <Button
                      type="button"
                      variant="secondary"
                      className="h-11 rounded-xl font-bold"
                      onClick={() => {
                        setPicked([]);
                        setPicking(true);
                      }}
                    >
                      <UserPlus aria-hidden className="h-4 w-4" />
                      Incluir pessoa
                    </Button>
                  )}
                  <Button type="button" className="h-11 rounded-xl font-bold" onClick={onClose}>
                    Pronto
                  </Button>
                </div>
              </SheetFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
      <Confirm
        open={removing !== null}
        title={`Retirar ${removing?.name ?? ""} da lista?`}
        body="A presença é cancelada, junto com os convidados dessa pessoa. A mudança fica registrada com o seu nome."
        action="Retirar"
        danger
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          presenceActions.remove(event.id, removing!);
          setRemoving(null);
          toast(`${removing!.name} saiu da lista`);
        }}
      />
    </>
  );
}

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
