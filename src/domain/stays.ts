/** People who leave a group by themselves after a while, and the group they go to. */
import { dayOf } from "@/domain/dates";
import { isPast } from "@/domain/events";
import { addMembers, isAutomatic } from "@/domain/groups";
import {
  COMMUNITY,
  type CommunityData,
  type CommunityEvent,
  type GroupId,
  type GroupMap,
  type GroupState,
  type Stay,
} from "@/domain/types";

/** Without a roll call, having confirmed is all that is known. */
function tookPart(e: CommunityEvent, person: string) {
  const own = e.confirmations.find((c) => c.personId === person);
  const called = e.controls.attendance && e.confirmations.some((c) => c.attended !== undefined);
  return Boolean(own && (!called || own.attended));
}

/** Only finished days count, so correcting the roll call during the event changes nothing. */
const eventsTaken = (
  events: CommunityEvent[],
  person: string,
  since: Date | undefined,
  now: Date,
) =>
  events.filter(
    (e) =>
      e.status === "active" && isPast(e, now) && (!since || e.date >= since) && tookPart(e, person),
  ).length;

/** "YYYY-MM-DD" of the day someone who entered then leaves. January 31 plus a month is February 28. */
export function lastDay(stay: Stay, since: Date): string {
  const [year, month, day] = dayOf(since).split("-").map(Number) as [number, number, number];
  if (stay.unit === "weeks")
    return new Date(Date.UTC(year, month - 1, day + stay.count * 7)).toISOString().slice(0, 10);
  const target = month - 1 + stay.count;
  const end = new Date(Date.UTC(year, target + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, target, Math.min(day, end))).toISOString().slice(0, 10);
}

/** Who takes care of the group is not passing through it. */
export const takesCare = (group: GroupState, person: string) =>
  group.admins.includes(person) || group.responsibles.includes(person);

/** How far someone is from leaving; null for who stays. */
export function stayOf(group: GroupState, person: string, events: CommunityEvent[], now: Date) {
  const { stay } = group;
  if (!stay || isAutomatic(group.mode) || takesCare(group, person)) return null;
  const since = group.joined?.[person];
  if (stay.unit === "events") {
    const taken = eventsTaken(events, person, since, now);
    return { taken, until: undefined, over: taken >= stay.count };
  }
  const until = since && lastDay(stay, since);
  return { taken: undefined, until, over: Boolean(until && until <= dayOf(now)) };
}

/**
 * Whether people may be sent here by a link or by the end of a stay. A group with accesses may be
 * chosen too, by who can give them: see `destinations`.
 */
export const receivesPeople = (group: GroupState | undefined): group is GroupState =>
  Boolean(group && group.id !== COMMUNITY && !group.archived && !isAutomatic(group.mode));

/** A group that would send people back here, sooner or later, is not a way out. */
export function nextAllowed(all: GroupMap, id: GroupId, next: GroupId): boolean {
  const seen = new Set<GroupId>([id]);
  for (let at: GroupId | undefined = next; at; at = all[at]?.stay?.next) {
    if (at === id) return false;
    if (seen.has(at)) break;
    seen.add(at);
  }
  return receivesPeople(all[next]);
}

/** Whoever reached the end of the stay leaves, and goes on to the next group when there is one. */
export function endStays(
  groups: GroupMap,
  { events }: Pick<CommunityData, "events">,
  now: Date,
): GroupMap {
  let next = groups;
  for (const group of Object.values(groups)) {
    if (!group.stay || group.archived) continue;
    const leaving = group.members.filter((person) => stayOf(group, person, events, now)?.over);
    if (!leaving.length) continue;
    const joined = Object.fromEntries(
      Object.entries(group.joined ?? {}).filter(([person]) => !leaving.includes(person)),
    );
    const current = next[group.id]!;
    const members = current.members.filter((person) => !leaving.includes(person));
    next = { ...next, [group.id]: { ...current, members, joined } };
    const to = group.stay.next;
    if (to && receivesPeople(next[to])) next = addMembers(next, to, leaving, now);
  }
  return next;
}

/** Who would leave at once if this became the rule of the group. */
export const leavingAtOnce = (
  groups: GroupMap,
  id: GroupId,
  data: Pick<CommunityData, "events">,
  now: Date,
) => {
  const after = endStays({ [id]: groups[id]! }, data, now)[id]!.members;
  return groups[id]!.members.filter((person) => !after.includes(person));
};
