/** Telling apart whoever is arriving, which only makes sense together with the welcome. */
import { isPast } from "@/domain/events";
import type { CommunityData, CommunityEvent, ModuleKey, Person } from "@/domain/types";

/** Without it, a person is just in the community or out of it. The marks stay, for when it returns. */
export const hasNewcomers = (modules: Record<ModuleKey, boolean>) =>
  modules.welcome && modules.newcomers;

/** Without a roll call, having confirmed is all that is known. */
function tookPart(e: CommunityEvent, person: string) {
  const own = e.confirmations.find((c) => c.personId === person);
  const called = e.controls.attendance && e.confirmations.some((c) => c.attended !== undefined);
  return Boolean(own && (!called || own.attended));
}

/** Only finished days count, so correcting the roll call during the event changes nothing. */
export const eventsTaken = (events: CommunityEvent[], person: Person, now: Date) =>
  events.filter(
    (e) =>
      e.status === "active" &&
      isPast(e, now) &&
      (!person.newcomerSince || e.date >= person.newcomerSince) &&
      tookPart(e, person.personId),
  ).length;

/** Who already came often enough stops being one. */
export function graduate(
  data: Pick<CommunityData, "people" | "events" | "settings" | "entrySetup">,
  now: Date,
): Person[] {
  const goal = data.entrySetup.graduateAfter;
  if (!goal || !hasNewcomers(data.settings.modules)) return data.people;
  return data.people.map((p) =>
    p.active && p.newcomer && eventsTaken(data.events, p, now) >= goal
      ? { ...p, newcomer: false }
      : p,
  );
}

/** Marking someone again starts the count over. */
export const stampNewcomer = (next: Person, before: Person | undefined, now: Date): Person =>
  next.newcomer && !before?.newcomer ? { ...next, newcomerSince: now } : next;
