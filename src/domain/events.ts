import { dayOf } from "@/domain/dates";
import { newId } from "@/domain/ids";
import { memberTiersOf } from "@/domain/money";
import { paymentTrace } from "@/domain/payments";
import {
  COMMUNITY,
  type CommunityEvent,
  type Confirmation,
  type EventControls,
  type GroupId,
  type Guest,
  type LineAdjustment,
  type PresenceLog,
} from "@/domain/types";

/** Starting point of a community that never chose its own. */
export const defaultControls: EventControls = {
  attendance: false,
  payment: false,
  guests: false,
  guestLimit: 2,
  showConfirmed: "list",
};

/** Gives the event its look, its suggestions and its administrators. */
export const mainGroup = (e: Pick<CommunityEvent, "audience">): GroupId =>
  e.audience[0] ?? COMMUNITY;

/* ---------- Counting and state ---------- */

export const headcount = (e: Pick<CommunityEvent, "confirmations">) =>
  e.confirmations.reduce((sum, c) => sum + 1 + c.guests.length, 0);

/** How many really came, guests included. */
export const attendedCount = (e: Pick<CommunityEvent, "confirmations">) =>
  e.confirmations.reduce(
    (sum, c) => sum + (c.attended ? 1 : 0) + c.guests.filter((g) => g.attended).length,
    0,
  );

/** Seats left; Infinity when the event has no limit. */
export const seatsLeft = (e: CommunityEvent) =>
  e.capacity == null ? Infinity : Math.max(0, e.capacity - headcount(e));

export const confirmationOf = (e: CommunityEvent, person: string) =>
  e.confirmations.find((c) => c.personId === person);

export const hasStarted = (e: CommunityEvent, now: Date) => e.date.getTime() <= now.getTime();

const deadlinePassed = (e: CommunityEvent, now: Date) =>
  Boolean(e.deadline && e.deadline.getTime() <= now.getTime());

/** An event stays in the agenda for its whole day. */
export const isPast = (e: CommunityEvent, now: Date) => dayOf(e.date) < dayOf(now);

/** The roll call opens on the day, before the time, and never closes. */
export const callIsOpen = (e: CommunityEvent, now: Date) =>
  hasStarted(e, now) || dayOf(e.date) === dayOf(now);

export type PresenceState = "canceled" | "confirmed" | "full" | "closed" | "paused" | "open";

/** Canceled wins over everything; a confirmed person sees "confirmed" before full/closed. */
export function presenceState(e: CommunityEvent, viewer: string, now: Date): PresenceState {
  if (e.status === "canceled") return "canceled";
  if (confirmationOf(e, viewer)) return "confirmed";
  if (hasStarted(e, now) || deadlinePassed(e, now)) return "closed";
  if (seatsLeft(e) === 0) return "full";
  if (!e.confirmationsOpen) return "paused";
  return "open";
}

/** Nobody confirmed and nothing was recorded: deleting loses no history. */
export const canDelete = (e: CommunityEvent) => e.confirmations.length === 0 && !e.log.length;

/* ---------- Changes (pure: always return a new event) ---------- */

const entry = (by: string, now: Date, text: string): PresenceLog => ({
  id: newId("log"),
  at: now,
  by,
  text,
});

const replace = (e: CommunityEvent, next: Confirmation): CommunityEvent => ({
  ...e,
  confirmations: e.confirmations.some((c) => c.personId === next.personId)
    ? e.confirmations.map((c) => (c.personId === next.personId ? next : c))
    : [...e.confirmations, next],
});

/** Own confirmation. Returns the same event when the rules do not allow it. */
export function confirmPresence(
  e: CommunityEvent,
  person: string,
  now: Date,
  choice: { tierId?: string | undefined; guests?: Guest[] } = {},
): CommunityEvent {
  const guests = choice.guests ?? [];
  if (presenceState(e, person, now) !== "open" || seatsLeft(e) < 1 + guests.length) return e;
  return replace(e, {
    personId: person,
    guests,
    tierId: choice.tierId ?? memberTiersOf(e)[0]?.id,
  });
}

/** Changes the own tier and guests. New guests need open confirmations and free seats. */
export function updateParticipation(
  e: CommunityEvent,
  person: string,
  now: Date,
  choice: { tierId?: string | undefined; guests: Guest[] },
): CommunityEvent {
  const current = confirmationOf(e, person);
  if (!current || e.status === "canceled" || hasStarted(e, now)) return e;
  const added = choice.guests.length - current.guests.length;
  if (added > 0 && (added > seatsLeft(e) || !acceptsMore(e, now))) return e;
  return replace(e, { ...current, tierId: choice.tierId, guests: choice.guests });
}

export const acceptsMore = (e: CommunityEvent, now: Date) =>
  e.status === "active" && e.confirmationsOpen && !deadlinePassed(e, now) && !hasStarted(e, now);

/** People may give up until the event starts. After the deadline it leaves a trace. */
export function withdraw(e: CommunityEvent, person: string, now: Date): CommunityEvent {
  if (!confirmationOf(e, person) || e.status === "canceled" || hasStarted(e, now)) return e;
  const next = { ...e, confirmations: e.confirmations.filter((c) => c.personId !== person) };
  return deadlinePassed(e, now)
    ? { ...next, log: [...e.log, entry(person, now, "desistiu depois do prazo")] }
    : next;
}

/** "Desfazer": puts back the presence of `before` and drops the trace of having given up. */
export function undoWithdraw(e: CommunityEvent, before: CommunityEvent, person: string) {
  const own = confirmationOf(before, person);
  if (!own || confirmationOf(e, person)) return e;
  const kept = new Set(before.log.map((l) => l.id));
  return {
    ...e,
    confirmations: [...e.confirmations, own],
    log: e.log.filter((l) => l.by !== person || kept.has(l.id)),
  };
}

/** Marks a person (or one of their guests) as present or absent. */
export function markLine(
  e: CommunityEvent,
  person: string,
  guestId: string | null,
  attended: boolean,
): CommunityEvent {
  const current = confirmationOf(e, person);
  if (!current) return e;
  return replace(
    e,
    guestId
      ? {
          ...current,
          guests: current.guests.map((g) => (g.id === guestId ? { ...g, attended } : g)),
        }
      : { ...current, attended },
  );
}

/** Payment and note of a person. After the day of the event, a change of payment leaves a trace. */
export function adjustLine(
  e: CommunityEvent,
  line: { person: string; name: string },
  change: LineAdjustment,
  by: string,
  now: Date,
): CommunityEvent {
  const current = confirmationOf(e, line.person);
  if (!current) return e;
  const next = replace(e, {
    ...current,
    ...change,
    ...(change.note !== undefined && { note: change.note.trim() || undefined }),
  });
  const samePayment =
    !("payment" in change) ||
    (Boolean(change.payment) === Boolean(current.payment) &&
      change.payment?.amount === current.payment?.amount &&
      change.payment?.waived === current.payment?.waived);
  return samePayment || !isPast(e, now)
    ? next
    : {
        ...next,
        log: [...next.log, entry(by, now, paymentTrace(e, change.payment, line.name))],
      };
}

/** Someone with access includes a person, even when full, closed or already started. */
export function includePerson(
  e: CommunityEvent,
  person: string,
  name: string,
  by: string,
  now: Date,
): CommunityEvent {
  if (confirmationOf(e, person)) return e;
  const started = hasStarted(e, now);
  return {
    ...replace(e, {
      personId: person,
      guests: [],
      tierId: memberTiersOf(e)[0]?.id,
      ...(started && e.controls.attendance ? { attended: true } : {}),
    }),
    log: [...e.log, entry(by, now, `incluiu ${name}`)],
  };
}

export function removePerson(
  e: CommunityEvent,
  person: string,
  name: string,
  by: string,
  now: Date,
): CommunityEvent {
  if (!confirmationOf(e, person)) return e;
  return {
    ...e,
    confirmations: e.confirmations.filter((c) => c.personId !== person),
    log: [...e.log, entry(by, now, `retirou ${name}`)],
  };
}

/**
 * The roll call itself is routine. What leaves a trace is a change made after the day of the event.
 * `name` is how the line appears in the list, guests included.
 */
export function markPresence(
  e: CommunityEvent,
  line: { person: string; guestId?: string | undefined; name: string },
  attended: boolean,
  by: string,
  now: Date,
): CommunityEvent {
  const next = markLine(e, line.person, line.guestId ?? null, attended);
  if (!isPast(e, now)) return next;
  const text = `marcou que ${line.name} ${attended ? "veio" : "não veio"}`;
  return { ...next, log: [...next.log, entry(by, now, text)] };
}

/** Stays in the agenda with the reason, so nobody goes for nothing. */
export const cancelEvent = (e: CommunityEvent, reason: string): CommunityEvent => ({
  ...e,
  status: "canceled",
  cancelReason: reason.trim() || undefined,
});

export const reactivateEvent = (e: CommunityEvent): CommunityEvent => ({
  ...e,
  status: "active",
  cancelReason: undefined,
});

/** Presence may change while the form is open, so what was typed never overwrites it. */
export const applyForm = (e: CommunityEvent, form: CommunityEvent): CommunityEvent => ({
  ...form,
  confirmations: e.confirmations,
  log: e.log,
  status: e.status,
  cancelReason: e.cancelReason,
});
