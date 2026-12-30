import { useMemo, useState } from "react";
import {
  Ban,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Eye,
  Gift,
  HandCoins,
  HandHeart,
  Hourglass,
  Lock,
  MapPin,
  Phone,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { mainGroup, type CommunityEvent, type Confirmation, type Person } from "@/data/community";
import { AdminMenu, type AdminMenuItem } from "@/components/AdminMenu";
import { ConfirmedButton, haptic } from "@/components/ConfirmedButton";
import { MyPresenceSheet } from "@/components/MyPresenceSheet";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Disclosure } from "@/components/sheet-parts";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { Button } from "@/components/ui/button";
import { findPerson, useApp, useRules, useWords, type CancelStyle } from "@/lib/app-store";
import { eventCoverSource } from "@/lib/event-cover";
import {
  confirmationOf,
  confirmPresence,
  eventPermissions,
  hasStarted,
  headcount,
  isPast,
  presenceState,
  updateParticipation,
  withdraw,
} from "@/lib/event-rules";
import { colorText, listText } from "@/lib/group-presentation";
import { amountDue, formatMoney, tierOf, tiersOf, tierText } from "@/lib/money";
import { ui } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

export type EventChange = (event: CommunityEvent, now: Date) => CommunityEvent;

function ContributionLine({ event }: { event: CommunityEvent }) {
  const { kind } = event.contribution;
  const Icon = kind === "gratuito" ? Gift : kind === "voluntario" ? HandHeart : HandCoins;
  const tiers = tiersOf(event);
  return (
    <p className="flex items-start gap-2 text-sm font-semibold text-foreground/80">
      <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        {kind === "gratuito"
          ? "Gratuito"
          : kind === "voluntario"
            ? "Contribuição voluntária"
            : tiers.map((t) => tierText(t, tiers.length === 1)).join(" · ")}
      </span>
    </p>
  );
}

/** Replaces the main button when there is nothing to do. */
export function StatusBanner({
  icon: Icon,
  tone = "neutral",
  children,
}: {
  icon: LucideIcon;
  tone?: "neutral" | "good" | "bad";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-center text-sm font-bold",
        tone === "good" && "bg-accent/15 text-accent",
        tone === "bad" && "bg-destructive/12 text-destructive",
        tone === "neutral" && "bg-secondary text-muted-foreground",
      )}
    >
      <Icon aria-hidden className="h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function EventCard({
  event,
  onChange,
  menu = [],
  cancelStyle,
}: {
  event: CommunityEvent;
  /** Applies a change over the latest version of the event. */
  onChange: (change: EventChange) => void;
  menu?: AdminMenuItem[];
  /** Forces one way of canceling; otherwise uses the one chosen for the example. */
  cancelStyle?: CancelStyle;
}) {
  const app = useApp();
  const ctx = useRules();
  const w = useWords();
  const [adjusting, setAdjusting] = useState(false);

  const { viewer, now, groups, people } = app;
  const perms = eventPermissions(event, ctx);
  const state = presenceState(event, viewer, now);
  const group = groups[mainGroup(event)] ?? groups["comunidade"]!;
  const mine = confirmationOf(event, viewer);
  const past = isPast(event, now);
  const started = hasStarted(event, now);
  const tiers = tiersOf(event);
  const { controls } = perms;
  const total = headcount(event);

  const confirm = () => {
    if (tiers.length > 1) {
      setAdjusting(true);
      return;
    }
    haptic();
    onChange((e, at) => confirmPresence(e, viewer, at));
  };
  const cancel = () => {
    const before = mine;
    const log = event.log;
    onChange((e, at) => withdraw(e, viewer, at));
    toast("Presença cancelada", {
      ...(before && {
        action: {
          label: "Desfazer",
          onClick: () =>
            onChange((e) =>
              confirmationOf(e, viewer)
                ? e
                : { ...e, confirmations: [...e.confirmations, before], log },
            ),
        },
      }),
    });
  };

  const audienceNames = listText(event.audience.map((id) => groups[id]?.name ?? "outro grupo"));

  return (
    <article className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_3px_oklch(0.4_0.05_60/0.1),0_4px_14px_-6px_oklch(0.4_0.05_60/0.14)]">
      {event.cover && (
        <img
          src={eventCoverSource(event.cover)}
          alt=""
          loading="lazy"
          className="block h-auto w-full"
        />
      )}
      <div className="px-5 pt-4">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-display text-lg font-semibold text-foreground">
            <Clock aria-hidden className="h-5 w-5 text-muted-foreground" />
            {event.date.toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "America/Sao_Paulo",
            })}
            {started && !past && event.status === "active" && (
              <span className="rounded-full bg-accent/15 px-2.5 py-1 font-sans text-xs font-bold text-accent">
                Já começou
              </span>
            )}
          </span>
          <AdminMenu label={`Gerenciar ${event.title}`} items={menu} />
        </div>

        <h3 className="mt-1 flex items-start gap-2 font-display text-xl font-semibold leading-snug tracking-tight">
          <SymbolGlyph
            symbol={event.symbol ?? group.icon}
            label={group.name}
            className={cn("mt-1 h-5 w-5 shrink-0 text-xl", colorText[event.color ?? group.color])}
          />
          <span>{event.title}</span>
        </h3>

        <div className="mt-2.5 space-y-1.5">
          {event.location.trim() && (
            <p className="flex items-start gap-2 text-sm font-semibold text-foreground/80">
              <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{event.location}</span>
            </p>
          )}
          {state !== "canceled" && <ContributionLine event={event} />}
        </div>
      </div>

      <div className="px-5 pt-3.5">
        {state === "canceled" ? (
          <>
            <StatusBanner icon={Ban} tone="bad">
              {w.One} cancelad{w.o}
            </StatusBanner>
            {event.cancelReason && (
              <p className="mt-2 text-center text-sm text-foreground/80">{event.cancelReason}</p>
            )}
          </>
        ) : past ? (
          mine ? (
            <StatusBanner icon={CheckCircle2} tone="good">
              {mine.attended ? "Você participou" : "Você confirmou presença"}
            </StatusBanner>
          ) : (
            <StatusBanner icon={CalendarCheck}>
              {w.One} realizad{w.o}
            </StatusBanner>
          )
        ) : state === "confirmed" ? (
          started ? (
            <StatusBanner icon={CheckCircle2} tone="good">
              Presença confirmada
            </StatusBanner>
          ) : (
            <ConfirmedButton way={cancelStyle ?? app.cancelStyle} onCancel={cancel} />
          )
        ) : !perms.canParticipate ? (
          <StatusBanner icon={Eye}>Para participantes de {audienceNames}</StatusBanner>
        ) : state === "open" ? (
          <Button
            type="button"
            onClick={confirm}
            className="tap-target h-11 w-full gap-2.5 rounded-xl px-4 text-base font-bold active:scale-[0.98]"
          >
            <span
              aria-hidden
              className="h-5 w-5 shrink-0 rounded-md border-2 border-current opacity-90"
            />
            Confirmar presença
          </Button>
        ) : state === "paused" ? (
          <StatusBanner icon={Lock}>Confirmações fechadas</StatusBanner>
        ) : state === "full" ? (
          <StatusBanner icon={Users}>
            {w.One} lotad{w.o}
          </StatusBanner>
        ) : (
          <StatusBanner icon={Hourglass}>Confirmações encerradas</StatusBanner>
        )}
        {event.status === "active" && !past && (
          <MyPart
            event={event}
            mine={mine}
            open={state === "open" && perms.canParticipate}
            editable={!started}
            guestLimit={controls.guests ? controls.guestLimit : 0}
            payment={controls.payment}
            onAdjust={() => setAdjusting(true)}
          />
        )}
      </div>

      <div className="mt-3.5">
        {perms.showConfirmed === "count" && (
          <div className="flex min-h-11 items-center gap-2.5 border-t border-border/70 px-5 py-3 text-sm font-bold text-foreground/80">
            <Users aria-hidden className="h-4 w-4 text-muted-foreground" />
            {confirmedLabel(total, event.capacity)}
          </div>
        )}
        {perms.showConfirmed === "list" && (
          <Disclosure icon={Users} label={confirmedLabel(total, event.capacity)}>
            <ConfirmedPeople
              event={event}
              people={people}
              viewer={viewer}
              separate={app.settings.modules.newcomers}
              seeNewcomers={perms.seeNewcomers}
              reserved={controls.showConfirmed !== "list"}
            />
          </Disclosure>
        )}
        {event.guidance.length > 0 && (
          <Disclosure icon={BookOpen} label="Orientações">
            <ul className="space-y-1.5">
              {event.guidance.map((item, index) => (
                <li
                  key={index}
                  className="flex gap-2 text-sm leading-relaxed text-muted-foreground"
                >
                  <span
                    aria-hidden
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
        {event.contacts.length > 0 && (
          <Disclosure icon={Phone} label="Contatos da organização">
            <ul className="space-y-3">
              {event.contacts.map((contact) => (
                <li key={contact.personId ?? contact.phone}>
                  <PersonLine
                    name={contact.name}
                    detail={contact.role}
                    photo={contact.photo}
                    onOpen={() =>
                      ui.openPerson({ personId: contact.personId, contact, reference: true })
                    }
                  />
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
      </div>

      {adjusting && (
        <MyPresenceSheet
          event={event}
          viewer={viewer}
          now={now}
          guestLimit={controls.guests ? controls.guestLimit : 0}
          onClose={() => setAdjusting(false)}
          onSave={(choice) => {
            haptic();
            onChange((e, at) =>
              confirmationOf(e, viewer)
                ? updateParticipation(e, viewer, at, choice)
                : confirmPresence(e, viewer, at, choice),
            );
            toast(mine ? "Participação atualizada" : "Presença confirmada");
          }}
        />
      )}
    </article>
  );
}

const confirmedLabel = (count: number, capacity?: number) =>
  `Confirmados · ${capacity != null ? `${count}/${capacity}` : count}`;

/** One line under the main button: guests and amount. Same height before and after confirming. */
function MyPart({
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
  open: boolean;
  editable: boolean;
  guestLimit: number;
  payment: boolean;
  onAdjust: () => void;
}) {
  const tiers = tiersOf(event);
  if (open && guestLimit > 0)
    return (
      <p className="flex min-h-11 items-center justify-center text-sm text-muted-foreground">
        Você pode levar até {guestLimit} {guestLimit === 1 ? "convidado" : "convidados"}
      </p>
    );
  if (!mine || (!tiers.length && !guestLimit && !mine.guests.length)) return null;

  const people = [
    tiers.length > 1 && tierOf(event, mine.tierId)?.label,
    mine.guests.length > 0 &&
      `${mine.guests.length} ${mine.guests.length === 1 ? "convidado" : "convidados"}`,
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

function PersonLine({
  name,
  detail,
  photo,
  initials,
  onOpen,
}: {
  name: string;
  detail?: string | undefined;
  photo?: string | undefined;
  initials?: string | undefined;
  onOpen: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onOpen}
      className="tap-target h-auto w-full justify-start gap-3 rounded-xl p-1 text-left hover:bg-secondary/60"
      aria-label={`Abrir perfil de ${name}`}
    >
      <PersonAvatar person={{ name, photo, initials }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{name}</span>
        {detail && <span className="block truncate text-xs text-muted-foreground">{detail}</span>}
      </span>
    </Button>
  );
}

function ConfirmedPeople({
  event,
  people,
  viewer,
  separate,
  seeNewcomers,
  reserved,
}: {
  event: CommunityEvent;
  people: Person[];
  viewer: string;
  /** Presents newcomers apart from the others. */
  separate: boolean;
  seeNewcomers: boolean;
  /** Participants do not see this list; only who takes care of the event does. */
  reserved: boolean;
}) {
  const { regular, newcomers } = useMemo(() => {
    const rows = event.confirmations
      .flatMap((c) => {
        const person = findPerson(people, c.personId);
        return person ? [{ person, guests: c.guests }] : [];
      })
      .sort((a, b) => a.person.name.localeCompare(b.person.name, "pt-BR"));
    const isNew = (p: Person) => separate && Boolean(p.newcomer) && p.personId !== viewer;
    return {
      regular: rows.filter((r) => !isNew(r.person)),
      newcomers: rows.filter((r) => isNew(r.person)),
    };
  }, [event.confirmations, people, separate, viewer]);

  const list = (rows: typeof regular) => (
    <ul className="space-y-3">
      {rows.map(({ person, guests }) => (
        <li key={person.personId}>
          <PersonLine
            name={person.name}
            photo={person.photo}
            initials={person.initials}
            detail={
              guests.length
                ? `${guests.length === 1 ? "Convidado" : "Convidados"}: ${listText(guests.map((g) => g.name))}`
                : undefined
            }
            onOpen={() => ui.openPerson({ personId: person.personId })}
          />
        </li>
      ))}
    </ul>
  );
  const hiddenGuests = newcomers.reduce((sum, r) => sum + r.guests.length, 0);

  if (!event.confirmations.length)
    return <p className="text-sm text-muted-foreground">Ninguém confirmou ainda.</p>;
  return (
    <>
      {reserved && (
        <p className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Lock aria-hidden className="h-4 w-4 shrink-0" />
          Só quem cuida da presença vê estes nomes.
        </p>
      )}
      {list(regular)}
      {newcomers.length > 0 &&
        (seeNewcomers ? (
          <div className="mt-4 border-t border-border/70 pt-3">
            <p className="mb-3 text-sm font-bold text-foreground/80">
              Novatos · {newcomers.length}
            </p>
            {list(newcomers)}
          </div>
        ) : (
          <p className="mt-3 text-sm font-semibold text-muted-foreground">
            {regular.length ? "e mais " : ""}
            {newcomers.length} {newcomers.length === 1 ? "novato" : "novatos"}
            {hiddenGuests > 0 &&
              ` e ${hiddenGuests} ${hiddenGuests === 1 ? "convidado" : "convidados"}`}
          </p>
        ))}
    </>
  );
}
