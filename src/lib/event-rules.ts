import {
  COMMUNITY,
  mainGroup,
  type CommunityEvent,
  type Confirmation,
  type EventControls,
  type GroupId,
  type Guest,
  type ModuleKey,
  type PresenceLog,
} from "@/data/community";
import { accessesOf, effectiveMembers, type AccessKey, type GroupMap } from "@/lib/group-rules";
import { memberTiersOf, tiersOf } from "@/lib/money";
import { spParts } from "@/lib/sp-date";

export interface RuleContext {
  groups: GroupMap;
  /** Ids of active people. */
  everyone: string[];
  viewer: string;
  mine: Set<AccessKey>;
  modules: Record<ModuleKey, boolean>;
  now: Date;
}

export function createContext(input: Omit<RuleContext, "mine">): RuleContext {
  return { ...input, mine: accessesOf(input.groups, input.viewer, input.everyone) };
}

/* ---------- Counting and state ---------- */

export const headcount = (e: Pick<CommunityEvent, "confirmations">) =>
  e.confirmations.reduce((sum, c) => sum + 1 + c.guests.length, 0);

/** Seats left; Infinity when the event has no limit. */
export const seatsLeft = (e: CommunityEvent) =>
  e.capacity == null ? Infinity : Math.max(0, e.capacity - headcount(e));

export const confirmationOf = (e: CommunityEvent, person: string) =>
  e.confirmations.find((c) => c.personId === person);

export const hasStarted = (e: CommunityEvent, now: Date) => e.date.getTime() <= now.getTime();

const deadlinePassed = (e: CommunityEvent, now: Date) =>
  Boolean(e.deadline && e.deadline.getTime() <= now.getTime());

/** An event stays in the agenda for its whole day. */
export const isPast = (e: CommunityEvent, now: Date) => spParts(e.date).date < spParts(now).date;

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

/* ---------- Who sees and does what ---------- */

export function activeControls(
  controls: EventControls,
  modules: Record<ModuleKey, boolean>,
): EventControls {
  return {
    ...controls,
    payment: controls.payment && modules.payments,
    guests: controls.guests && modules.guests,
  };
}

export function eventPermissions(e: CommunityEvent, ctx: RuleContext) {
  const { groups, everyone, viewer, mine } = ctx;
  const belongs = e.audience.some((id) =>
    id === COMMUNITY
      ? everyone.includes(viewer)
      : effectiveMembers(groups, id, everyone).includes(viewer),
  );
  const main = groups[mainGroup(e)];
  const adminOfMain = Boolean(main && main.id !== COMMUNITY && main.admins.includes(viewer));
  const adminOfAny = e.audience.some(
    (id) => id !== COMMUNITY && groups[id]?.admins.includes(viewer),
  );
  const confirmed = Boolean(confirmationOf(e, viewer));
  const organizes = e.contacts.some((c) => c.personId === viewer);
  const canEdit = mine.has("manage_events") || adminOfMain;
  const controls = activeControls(e.controls, ctx.modules);
  const canPresence = canEdit || mine.has("manage_attendance");
  const canPayment =
    controls.payment && tiersOf(e).length > 0 && (canEdit || mine.has("manage_payments"));
  const manages = canPresence || canPayment;
  return {
    visible: belongs || confirmed || organizes || adminOfAny || mine.has("see_all_events"),
    /** Seeing an event is not the same as being invited to it. */
    canParticipate: belongs,
    canEdit,
    canPresence,
    canPayment,
    manages,
    showConfirmed: manages ? ("list" as const) : controls.showConfirmed,
    seeNewcomers: !ctx.modules.newcomers || canPresence || mine.has("see_newcomers"),
    controls,
  };
}

/** Groups the viewer may create events for. */
export function audienceOptions(ctx: RuleContext): GroupId[] {
  return Object.values(ctx.groups)
    .filter(
      (g) =>
        !g.archived &&
        (ctx.mine.has("manage_events") || (g.id !== COMMUNITY && g.admins.includes(ctx.viewer))),
    )
    .map((g) => g.id);
}

/** Nobody confirmed and nothing was recorded: deleting loses no history. */
export const canDelete = (e: CommunityEvent) => e.confirmations.length === 0 && !e.log.length;

/* ---------- Changes (pure: always return a new event) ---------- */

let sequence = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${++sequence}`;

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

export const isLateWithdrawal = (e: CommunityEvent, now: Date) => deadlinePassed(e, now);

export interface LineChange {
  attended?: boolean | undefined;
  paid?: boolean | undefined;
}

/** Marks a person (or one of their guests) as present/absent or paid/pending. */
export function markLine(
  e: CommunityEvent,
  person: string,
  guestId: string | null,
  change: LineChange,
): CommunityEvent {
  const current = confirmationOf(e, person);
  if (!current) return e;
  return replace(
    e,
    guestId
      ? {
          ...current,
          guests: current.guests.map((g) => (g.id === guestId ? { ...g, ...change } : g)),
        }
      : { ...current, ...change },
  );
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

/** After the start, attendance and payment changes are also traced. */
export function logChange(e: CommunityEvent, by: string, now: Date, text: string): CommunityEvent {
  return { ...e, log: [...e.log, entry(by, now, text)] };
}
