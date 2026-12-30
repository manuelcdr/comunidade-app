import { useMemo, useState } from "react";
import { Check, HandCoins, History, Search, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import type { CommunityEvent, EventContact, Guest, Person } from "@/data/community";
import { OrganizerPicker } from "@/components/OrganizerSelector";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Confirm, Disclosure, SheetFooter } from "@/components/sheet-parts";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { appStore, findPerson, nameOf, useApp, useRules } from "@/lib/app-store";
import {
  eventPermissions,
  hasStarted,
  headcount,
  includePerson,
  logChange,
  markLine,
  removePerson,
  type LineChange,
} from "@/lib/event-rules";
import { formatMoney, paymentTotals, tierOf, tiersOf } from "@/lib/money";
import { normalizeName } from "@/lib/people";
import { spParts } from "@/lib/sp-date";
import { ui } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

/** Large on/off mark with icon and text, so it never depends on color alone. */
function MarkButton({
  on,
  label,
  onLabel,
  money,
  name,
  onToggle,
}: {
  on: boolean;
  label: string;
  onLabel: string;
  money?: boolean;
  name: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${name}: ${on ? onLabel : label}`}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        on
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-card text-foreground/80",
      )}
    >
      {on ? (
        <Check aria-hidden className="h-4 w-4" strokeWidth={3} />
      ) : money ? (
        <HandCoins aria-hidden className="h-4 w-4 text-muted-foreground" />
      ) : (
        <span aria-hidden className="h-4 w-4 rounded border-2 border-selection-border" />
      )}
      {on ? onLabel : label}
    </button>
  );
}

/** Who confirmed, who came and who paid. Everything is saved at once, as in a paper list. */
export function PresenceSheet({ event, onClose }: { event: CommunityEvent; onClose: () => void }) {
  const { people, viewer, now } = useApp();
  const perms = eventPermissions(event, useRules());
  const [search, setSearch] = useState("");
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<EventContact[]>([]);
  const [removing, setRemoving] = useState<Person | null>(null);

  const started = hasStarted(event, now);
  const callOpen = started || spParts(event.date).date === spParts(now).date;
  const calls = perms.canPresence && perms.controls.attendance;
  const pays = perms.canPayment;
  const tiers = tiersOf(event);
  const money = paymentTotals(event);
  const total = headcount(event);
  const came = event.confirmations.reduce(
    (sum, c) => sum + (c.attended ? 1 : 0) + c.guests.filter((g) => g.attended).length,
    0,
  );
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
            normalizeName(name).includes(normalizeName(search)),
          ),
        )
        .sort((a, b) => a.person.name.localeCompare(b.person.name, "pt-BR")),
    [event.confirmations, people, search],
  );

  const mark = (personId: string, guest: Guest | null, name: string, change: LineChange) =>
    appStore.changeEvent(event.id, (e, at) => {
      const next = markLine(e, personId, guest?.id ?? null, change);
      // The roll call itself is routine; what is traced is a change made after the day.
      const late = spParts(e.date).date < spParts(at).date;
      if (!late) return next;
      const text =
        "attended" in change
          ? `marcou que ${name} ${change.attended ? "veio" : "não veio"}`
          : `marcou ${name} como ${change.paid ? "pago" : "a pagar"}`;
      return logChange(next, viewer, at, text);
    });

  const marks = (
    personId: string,
    guest: Guest | null,
    name: string,
    line: {
      attended?: boolean | undefined;
      paid?: boolean | undefined;
      tierId?: string | undefined;
    },
  ) => {
    const price = tierOf(event, line.tierId);
    if (!(calls && callOpen) && !pays) return null;
    return (
      <div className="flex flex-wrap gap-2">
        {calls && callOpen && (
          <MarkButton
            name={name}
            on={Boolean(line.attended)}
            label="Veio"
            onLabel="Veio"
            onToggle={() => mark(personId, guest, name, { attended: !line.attended })}
          />
        )}
        {pays && price && (
          <MarkButton
            money
            name={name}
            on={Boolean(line.paid)}
            label={`${formatMoney(price.amount)} a pagar`}
            onLabel={`${formatMoney(price.amount)} pago`}
            onToggle={() => mark(personId, guest, name, { paid: !line.paid })}
          />
        )}
      </div>
    );
  };

  /** A single mark fits beside the name, which keeps a long roll call short. */
  const inline = !(calls && callOpen && pays);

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
              <OrganizerPicker
                people={absent}
                selected={picked}
                onChange={(list) => setPicked(list)}
                title="Incluir pessoas"
                subtitle={event.title}
                backLabel="Voltar à lista"
                emptyText="Todas as pessoas já estão na lista."
                onBack={() => setPicking(false)}
                onDone={() => {
                  if (picked.length) {
                    appStore.changeEvent(event.id, (e, at) =>
                      picked.reduce(
                        (acc, p) => includePerson(acc, p.personId!, p.name, viewer, at),
                        e,
                      ),
                    );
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
              <div className="shrink-0 px-5 pb-3 pt-3">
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
                  {calls && callOpen && <Figure label="Vieram" value={`${came}`} />}
                  {pays && (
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
                {calls && !callOpen && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    A chamada abre no dia. Por enquanto, dá para incluir ou retirar pessoas.
                  </p>
                )}
              </div>
              <div className="relative shrink-0 px-5 pb-3">
                <Search
                  aria-hidden
                  className="pointer-events-none absolute left-8 top-[22px] h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  aria-label="Buscar na lista"
                  placeholder="Buscar na lista"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-11 rounded-xl bg-card pl-9 text-base md:text-base"
                />
              </div>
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
                    <li key={c.personId} className="space-y-2 px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-auto min-h-11 min-w-0 flex-1 justify-start gap-3 rounded-xl px-0 text-left hover:bg-transparent"
                          aria-label={`Abrir perfil de ${person.name}`}
                          onClick={() => ui.openPerson({ personId: person.personId })}
                        >
                          <PersonAvatar person={person} />
                          <span className="min-w-0 flex-1 whitespace-normal">
                            <span className="block text-base font-bold leading-tight">
                              {person.name}
                            </span>
                            {tiers.length > 1 && (
                              <span className="block text-xs text-muted-foreground">
                                {tierOf(event, c.tierId)?.label}
                              </span>
                            )}
                          </span>
                        </Button>
                        {inline && marks(c.personId, null, person.name, c)}
                        {perms.canPresence && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="-mr-2 h-11 w-11 shrink-0 rounded-full text-muted-foreground"
                            aria-label={`Retirar ${person.name}`}
                            onClick={() => setRemoving(person)}
                          >
                            <X aria-hidden className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      {!inline && (
                        <div className="pl-[3.25rem]">
                          {marks(c.personId, null, person.name, c)}
                        </div>
                      )}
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
                              {tiers.length > 1 ? tierOf(event, g.tierId)?.label : "convidado"}
                            </span>
                          </p>
                          <div className={inline ? "shrink-0" : "pl-3"}>
                            {marks(c.personId, g, `${g.name} (com ${person.name})`, g)}
                          </div>
                        </div>
                      ))}
                    </li>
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
                          {l.text} ·{" "}
                          {l.at.toLocaleString("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                            timeZone: "America/Sao_Paulo",
                          })}
                        </li>
                      ))}
                    </ul>
                  </Disclosure>
                )}
              </div>
              <SheetFooter>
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
          const person = removing!;
          appStore.changeEvent(event.id, (e, at) =>
            removePerson(e, person.personId, person.name, viewer, at),
          );
          setRemoving(null);
          toast(`${person.name} saiu da lista`);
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
