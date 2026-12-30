import { DAY_MS, dayOf, fromSpParts, spParts } from "@/domain/dates";
import { defaultControls } from "@/domain/events";
import { groupOrCommunity } from "@/domain/groups";
import { newId } from "@/domain/ids";
import { contactsOf } from "@/domain/people";
import {
  COMMUNITY,
  type CommunityEvent,
  type GroupId,
  type GroupMap,
  type Person,
} from "@/domain/types";

/** Tomorrow at 19:30: a sensible start that is never in the past. */
function suggestedDate(now: Date): Date {
  const tomorrow = dayOf(new Date(now.getTime() + DAY_MS));
  return fromSpParts(tomorrow, "19:30") ?? now;
}

export const blankEvent = (now: Date, base: Partial<CommunityEvent> = {}): CommunityEvent => ({
  id: newId("encontro"),
  title: "",
  date: suggestedDate(now),
  location: "",
  contribution: { kind: "gratuito" },
  audience: [COMMUNITY],
  status: "active",
  confirmations: [],
  controls: { ...defaultControls },
  guidance: [],
  contacts: [],
  confirmationsOpen: true,
  log: [],
  ...base,
});

/** Everything new starts from the settings and responsibles of the (first) group it is for. */
export function blankEventFor(
  { groups, people, now }: { groups: GroupMap; people: Person[]; now: Date },
  audience: GroupId[],
): CommunityEvent {
  const main = groupOrCommunity(groups, audience[0]);
  return blankEvent(now, {
    audience,
    controls: { ...main.controls },
    contacts: contactsOf(people, main.responsibles),
  });
}

/** Copy keeps reusable information; clears date, deadline, participation and history. */
export function copyEvent(e: CommunityEvent, now: Date): CommunityEvent {
  const day = dayOf(suggestedDate(now));
  return {
    ...structuredClone(e),
    id: newId("encontro"),
    date: fromSpParts(day, spParts(e.date).time) ?? suggestedDate(now),
    deadline: undefined,
    confirmations: [],
    status: "active",
    cancelReason: undefined,
    confirmationsOpen: true,
    log: [],
  };
}
