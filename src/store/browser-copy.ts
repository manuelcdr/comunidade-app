/** The copy of the state kept in the browser. Goes away when there is a database. */
import { DAY_MS, dayOf, daysBetween } from "@/domain/dates";
import { COMMUNITY, type CommunityEvent } from "@/domain/types";
import { exampleEventIds } from "@/example";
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
    exampleEventIds.has(e.id)
      ? {
          ...e,
          date: move(e.date),
          deadline: e.deadline && move(e.deadline),
          log: e.log.map((l) => ({ ...l, at: move(l.at) })),
        }
      : e,
  );
}

/** Null when the text is damaged or incomplete. Fields created later come from a fresh state. */
export function deserialize(text: string, now: Date): AppState | null {
  try {
    const saved = JSON.parse(text, unpack) as Partial<AppState>;
    if (!saved.people?.length || !saved.groups?.[COMMUNITY] || !saved.events || !saved.settings)
      return null;
    const today = dayOf(now);
    return {
      ...freshState(now),
      ...saved,
      events: shiftExample(saved.events, daysBetween(saved.day ?? today, today)),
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
