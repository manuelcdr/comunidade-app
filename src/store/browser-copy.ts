/** The copy of the state kept in the browser. Goes away when there is a database. */
import { DAY_MS, dayOf, daysBetween } from "@/domain/dates";
import { roundMoney, tierOf } from "@/domain/money";
import { COMMUNITY, type CommunityData, type CommunityEvent } from "@/domain/types";
import { exampleIds } from "@/example";
import { freshState, type AppState } from "@/store/state";

/** Change the number when an older copy can no longer be read: everyone restarts the example. */
const KEY = "comunidade-app:v1";

/** Dates are tagged, so they come back as dates and nothing else does. */
function pack(value: unknown): unknown {
  if (value instanceof Date) return { $date: value.toISOString() };
  if (Array.isArray(value)) return value.map(pack);
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, pack(v)]));
  return value;
}

const unpack = (_key: string, value: unknown) =>
  value && typeof value === "object" && "$date" in value
    ? new Date(String((value as { $date: unknown }).$date))
    : value;

/** Everything but what only makes sense while the page is open. */
export function serialize({ now: _now, ready: _ready, ...saved }: AppState) {
  return JSON.stringify(pack(saved));
}

/** Example events keep their distance from today; events created by people keep their dates. */
export function shiftExample(events: CommunityEvent[], days: number): CommunityEvent[] {
  if (!days) return events;
  const move = (d: Date) => new Date(d.getTime() + days * DAY_MS);
  return events.map((e) =>
    exampleIds.has(e.id)
      ? {
          ...e,
          date: move(e.date),
          deadline: e.deadline && move(e.deadline),
          log: e.log.map((l) => ({ ...l, at: move(l.at) })),
        }
      : e,
  );
}

type Moving = Pick<CommunityData, "events" | "talks" | "requests">;

/** Talks and requests of the example follow today together with its events. */
function follow(data: Moving, days: number): Moving {
  const move = (d: Date) => new Date(d.getTime() + days * DAY_MS);
  return {
    events: shiftExample(data.events, days),
    talks: data.talks.map((t) => (exampleIds.has(t.id) ? { ...t, date: move(t.date) } : t)),
    requests: data.requests.map((r) =>
      exampleIds.has(r.id)
        ? {
            ...r,
            at: move(r.at),
            decidedAt: r.decidedAt && move(r.decidedAt),
            notesAt: r.notesAt && move(r.notesAt),
          }
        : r,
    ),
  };
}

/** Copies made before "Acolhida" and "Cadastro" receive their part of the example. */
function withEntries(saved: Partial<AppState>, fresh: AppState): Partial<AppState> {
  if (saved.requests) return saved;
  const team = saved.groups?.["acolhimento"];
  const known = new Set(saved.events?.map((e) => e.id));
  return {
    ...saved,
    events: [...(saved.events ?? []), ...fresh.events.filter((e) => e.welcome && !known.has(e.id))],
    ...(team?.accesses.includes("see_newcomers") && {
      groups: {
        ...saved.groups,
        acolhimento: { ...team, accesses: [...team.accesses, "manage_welcome"] },
      },
    }),
  };
}

/** Copies made when a payment was only a yes/no for each person and each guest. */
function withPayments(events: CommunityEvent[]): CommunityEvent[] {
  type OldLine = { tierId?: string; paid?: boolean };
  const without = <T extends object>(line: T) => {
    const { paid: _paid, ...rest } = line as T & OldLine;
    return rest as T;
  };
  return events.map((e) => ({
    ...e,
    confirmations: e.confirmations.map((c) => {
      const lines = [c, ...c.guests] as OldLine[];
      if (!lines.some((line) => "paid" in line)) return c;
      const amount = lines
        .filter((line) => line.paid)
        .reduce((sum, line) => sum + (tierOf(e, line.tierId)?.amount ?? 0), 0);
      return {
        ...without(c),
        guests: c.guests.map(without),
        ...(amount > 0 && { payment: { amount: roundMoney(amount) } }),
      };
    }),
  }));
}

/** Null when the text is damaged or incomplete. Fields created later come from a fresh state. */
export function deserialize(text: string, now: Date): AppState | null {
  try {
    const copy = JSON.parse(text, unpack) as Partial<AppState>;
    if (!copy.people?.length || !copy.groups?.[COMMUNITY] || !copy.events || !copy.settings)
      return null;
    const today = dayOf(now);
    const fresh = freshState(now);
    // What an older copy does not have is already relative to today.
    const old = follow(
      { talks: [], requests: [], ...copy } as Moving,
      daysBetween(copy.day ?? today, today),
    );
    const saved = withEntries({ ...copy, events: withPayments(old.events) }, fresh);
    return {
      ...fresh,
      ...saved,
      ...(copy.requests && { talks: old.talks, requests: old.requests }),
      settings: {
        ...fresh.settings,
        ...copy.settings,
        modules: { ...fresh.settings.modules, ...copy.settings.modules },
      },
      day: today,
      now,
      ready: true,
    };
  } catch {
    return null;
  }
}

/** Reading may be forbidden (private window): the example is used instead. */
export function readCopy(now: Date): AppState | null {
  try {
    const text = localStorage.getItem(KEY);
    return text ? deserialize(text, now) : null;
  } catch {
    return null;
  }
}

/** False when it did not fit or is not allowed. */
export function writeCopy(state: AppState): boolean {
  try {
    localStorage.setItem(KEY, serialize(state));
    return true;
  } catch {
    return false;
  }
}
