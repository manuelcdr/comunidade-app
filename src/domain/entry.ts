/** Requests of whoever wants to enter, and the talks offered to them. */
import { acceptsMore, includePerson, seatsLeft } from "@/domain/events";
import { groupOfWay, wayOf } from "@/domain/entry-ways";
import { addMembers, effectiveMembers } from "@/domain/groups";
import { newId } from "@/domain/ids";
import { everyoneOf, findPerson, initialsOf, phoneOwner } from "@/domain/people";
import { DAY_MS } from "@/domain/dates";
import { plain } from "@/domain/text";
import type {
  CommunityData,
  CommunityEvent,
  EntryRequest,
  EntrySetup,
  EntryWay,
  Person,
  Talk,
} from "@/domain/types";

/* ---------- What is offered in the public page ---------- */

/** Everyone who chose this time and was not turned down. */
export const talkPeople = (requests: EntryRequest[], talkId: string) =>
  requests.filter((r) => r.talkId === talkId && r.status !== "declined");

export const talkSeats = (talk: Talk, requests: EntryRequest[]) =>
  Math.max(0, talk.capacity - talkPeople(requests, talk.id).length);

export type TalkState = "open" | "full" | "closed" | "past";

export function talkState(talk: Talk, requests: EntryRequest[], now: Date): TalkState {
  if (talk.date <= now) return "past";
  if (talk.closed) return "closed";
  return talkSeats(talk, requests) ? "open" : "full";
}

const byDate = (a: { date: Date }, b: { date: Date }) => a.date.getTime() - b.date.getTime();

type Offer = Pick<CommunityData, "events" | "talks" | "requests">;

type Rules = Pick<EntryWay, "id" | "talk" | "chooseEvent">;

const isTalkOf = (talk: Talk, way: Pick<EntryWay, "id">) => !talk.way || talk.way === way.id;

/** The talk always comes before the event the person chose. */
export const openTalks = (data: Offer, way: Rules, now: Date, before?: CommunityEvent): Talk[] =>
  data.talks
    .filter(
      (t) =>
        isTalkOf(t, way) &&
        talkState(t, data.requests, now) === "open" &&
        (!before || t.date < before.date),
    )
    .sort(byDate);

/** Events marked for whoever is arriving that still have a seat, and a talk in time. */
export const welcomeEvents = (data: Offer, way: Rules, now: Date): CommunityEvent[] =>
  data.events
    .filter(
      (e) =>
        e.welcome &&
        acceptsMore(e, now) &&
        seatsLeft(e) > 0 &&
        (!way.talk || openTalks(data, way, now, e).length > 0),
    )
    .sort(byDate);

/** Whether someone arriving finds everything that has to be chosen. */
export function hasDates(data: Offer, way: Rules, now: Date): boolean {
  if (way.chooseEvent) return welcomeEvents(data, way, now).length > 0;
  return !way.talk || openTalks(data, way, now).length > 0;
}

/** Checked again when sending: somebody else may have taken the last seat meanwhile. */
export function scheduleError(
  data: Offer,
  way: Rules,
  choice: Pick<EntryRequest, "eventId" | "talkId">,
  now: Date,
): "event" | "talk" | null {
  const event = way.chooseEvent
    ? welcomeEvents(data, way, now).find((e) => e.id === choice.eventId)
    : undefined;
  if (way.chooseEvent && !event) return "event";
  if (way.talk && !openTalks(data, way, now, event).some((t) => t.id === choice.talkId))
    return "talk";
  return null;
}

/* ---------- Following a request ---------- */

export type RequestStage =
  /** Has a talk ahead. */
  | "scheduled"
  /** The talk already happened, or there is none: someone has to decide. */
  | "deciding"
  /** Missed the talk, or it was canceled. */
  | "reschedule"
  /** Accepted, and still in the group of whoever enters by that way. */
  | "arriving"
  | "member"
  | "left"
  | "declined";

export function requestStage(
  r: EntryRequest,
  data: Pick<CommunityData, "people" | "groups" | "talks" | "entrySetup">,
  now: Date,
): RequestStage {
  if (r.status === "declined") return "declined";
  if (r.status === "accepted") {
    const person = findPerson(data.people, r.personId);
    if (!person?.active) return "left";
    return arrivalGroup(r, data) ? "arriving" : "member";
  }
  if (r.missedTalk) return "reschedule";
  const talk = data.talks.find((t) => t.id === r.talkId);
  if (talk) return talk.date > now ? "scheduled" : "deciding";
  return wayOf(data.entrySetup, r.way)?.talk ? "reschedule" : "deciding";
}

/** The group the person entered with the request, while still in it. */
export function arrivalGroup(r: EntryRequest, data: Pick<CommunityData, "people" | "groups">) {
  const group = r.groupId ? data.groups[r.groupId] : undefined;
  const stays =
    group &&
    !group.archived &&
    r.personId &&
    effectiveMembers(data.groups, group.id, everyoneOf(data.people)).includes(r.personId);
  return stays ? group : undefined;
}

export const isWaiting = (r: EntryRequest) => r.status === "waiting";

/** The talks stay in view while someone still has one, even after that way in was closed. */
export const usesTalks = ({
  entrySetup,
  requests,
}: Pick<CommunityData, "entrySetup" | "requests">) =>
  entrySetup.ways.some((way) => way.talk && way.on) ||
  requests.some((r) => isWaiting(r) && r.talkId !== undefined);

/** Waiting for the team, not for the day of the talk. */
export const needsAttention = (stage: RequestStage) =>
  stage === "deciding" || stage === "reschedule";

/** How many requests wait for the team, by any way in. */
export const waitingFor = (
  data: Pick<CommunityData, "people" | "groups" | "talks" | "entrySetup" | "requests"> & {
    now: Date;
  },
) => data.requests.filter((r) => needsAttention(requestStage(r, data, data.now))).length;

/** Registered people this request may be about. Same telephone is certain; same name is a hint. */
export function matchesOf(people: Person[], r: Pick<EntryRequest, "name" | "phone">) {
  const owner = phoneOwner(people, r.phone);
  const alike = people.filter((p) => p !== owner && plain(p.name) === plain(r.name));
  return { owner, alike };
}

/* ---------- Changes ---------- */

const patch = (list: EntryRequest[], id: string, change: (r: EntryRequest) => EntryRequest) =>
  list.map((r) => (r.id === id ? change(r) : r));

export const decline = (list: EntryRequest[], id: string, by: string, now: Date) =>
  patch(list, id, (r) => ({ ...r, status: "declined", decidedAt: now, decidedBy: by }));

export const reopen = (list: EntryRequest[], id: string) =>
  patch(list, id, (r) => ({
    ...r,
    status: "waiting",
    decidedAt: undefined,
    decidedBy: undefined,
  }));

export const reschedule = (
  list: EntryRequest[],
  id: string,
  choice: Pick<EntryRequest, "eventId" | "talkId">,
) => patch(list, id, (r) => ({ ...r, ...choice, missedTalk: undefined }));

/**
 * The form chosen was the wrong one: it goes on by another way, with what was already answered. The
 * talk stays only when that way has talks too, and that one serves.
 */
export const moveTo = <T extends Pick<CommunityData, "requests" | "talks">>(
  data: T,
  id: string,
  way: EntryWay,
) =>
  patch(data.requests, id, (r) => {
    const talk = data.talks.find((t) => t.id === r.talkId);
    const keeps = way.talk && talk && isTalkOf(talk, way);
    return {
      ...r,
      way: way.id,
      ...(!way.chooseEvent && { eventId: undefined }),
      ...(!keeps && { talkId: undefined, missedTalk: undefined }),
    };
  });

/** Whoever had chosen it needs another time. */
export function removeTalk<T extends Pick<CommunityData, "talks" | "requests">>(
  data: T,
  id: string,
) {
  return {
    talks: data.talks.filter((t) => t.id !== id),
    requests: data.requests.map((r) => (r.talkId === id ? { ...r, talkId: undefined } : r)),
  };
}

export interface Acceptance {
  /** Existing registration it belongs to; undefined creates one. */
  joinTo?: string | undefined;
}

/**
 * Turns the request into a registration, on the list of the event that was chosen and in the group of
 * that way in. Who was already registered stays in the groups they have.
 */
export function accept<
  T extends Pick<CommunityData, "people" | "groups" | "events" | "requests" | "entrySetup">,
>(data: T, id: string, choice: Acceptance, by: string, now: Date) {
  const r = data.requests.find((x) => x.id === id);
  if (!r || r.status !== "waiting") return data;
  const existing = findPerson(data.people, choice.joinTo);
  // One registration per telephone, whatever the screen had in hand.
  const owner = phoneOwner(data.people, r.phone, existing?.personId);
  if (owner) return data;
  const group = existing ? undefined : groupOfWay(data.groups, wayOf(data.entrySetup, r.way));
  const person: Person = {
    ...(existing ?? {
      personId: newId("pessoa"),
      name: r.name,
      initials: initialsOf(r.name),
      role: "",
      privacy: { birthday: false, whatsapp: false },
      // Nobody asked for the birthday and the photo yet.
      incomplete: true,
    }),
    phone: r.phone,
    whatsapp: r.whatsapp,
    active: true,
    ...(r.profile && {
      nickname: r.profile.nickname ?? existing?.nickname,
      birthday: r.profile.birthday ?? existing?.birthday,
      photo: r.profile.photo ?? existing?.photo,
      privacy: r.profile.privacy,
      incomplete: undefined,
    }),
  };
  return {
    ...data,
    people: existing
      ? data.people.map((p) => (p.personId === person.personId ? person : p))
      : [...data.people, person],
    groups: group ? addMembers(data.groups, group.id, [person.personId], now) : data.groups,
    events: data.events.map((e) =>
      e.id === r.eventId && e.status === "active" && e.date > now
        ? includePerson(e, person.personId, person.name, by, now)
        : e,
    ),
    requests: patch(data.requests, id, (x) => ({
      ...x,
      status: "accepted",
      personId: person.personId,
      groupId: group?.id,
      decidedAt: now,
      decidedBy: by,
      missedTalk: undefined,
    })),
  };
}

/* ---------- How long the answers stay ---------- */

const isExpired = (r: EntryRequest, way: EntryWay | undefined, now: Date) =>
  Boolean(
    way?.keepDays &&
    !r.erased &&
    r.decidedAt &&
    r.decidedAt.getTime() + way.keepDays * DAY_MS <= now.getTime(),
  );

/** How many requests would lose their answers with this way set up like this. */
export const expiredCount = (list: EntryRequest[], way: EntryWay, now: Date) =>
  list.filter((r) => r.way === way.id && isExpired(r, way, now)).length;

export const eraseExpired = (list: EntryRequest[], setup: EntrySetup, now: Date) =>
  list.map((r) =>
    isExpired(r, wayOf(setup, r.way), now) ? { ...r, answers: [], notes: "", erased: true } : r,
  );
