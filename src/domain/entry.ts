/** Requests of whoever wants to enter, and the talks offered to them. */
import { acceptsMore, includePerson, seatsLeft } from "@/domain/events";
import { newId } from "@/domain/ids";
import { hasNewcomers } from "@/domain/newcomers";
import { findPerson, initialsOf, phoneOwner } from "@/domain/people";
import { DAY_MS } from "@/domain/dates";
import { plain } from "@/domain/text";
import type {
  CommunityData,
  CommunityEvent,
  CommunitySettings,
  EntryConfig,
  EntryKind,
  EntryRequest,
  Person,
  Talk,
  WelcomeConfig,
} from "@/domain/types";

/* ---------- What is offered in the public page ---------- */

/** Everyone who chose this time and was not turned down. */
export const talkPeople = (requests: EntryRequest[], talkId: string) =>
  requests.filter((r) => r.talkId === talkId && r.status !== "declined" && r.kind === "welcome");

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

/** The talk always comes before the event the person chose. */
export const openTalks = (data: Offer, now: Date, before?: CommunityEvent): Talk[] =>
  data.talks
    .filter((t) => talkState(t, data.requests, now) === "open" && (!before || t.date < before.date))
    .sort(byDate);

/** Events marked for whoever is arriving that still have a seat, and a talk in time. */
export const welcomeEvents = (data: Offer, config: WelcomeConfig, now: Date): CommunityEvent[] =>
  data.events
    .filter(
      (e) =>
        e.welcome &&
        acceptsMore(e, now) &&
        seatsLeft(e) > 0 &&
        (!config.talk || openTalks(data, now, e).length > 0),
    )
    .sort(byDate);

/** In a community that turned events off, there is no first one to choose. */
export const welcomeIn = (
  settings: Pick<CommunitySettings, "modules">,
  config: WelcomeConfig,
): WelcomeConfig => ({ ...config, chooseEvent: config.chooseEvent && settings.modules.events });

/** Whether the public page of this way in is in use. */
export const isWayOpen = (
  { settings, entrySetup }: Pick<CommunityData, "settings" | "entrySetup">,
  kind: EntryKind,
) => settings.modules.welcome && entrySetup[kind].on;

/** Whether someone arriving finds everything that has to be chosen. */
export function acceptsWelcome(data: Offer, config: WelcomeConfig, now: Date): boolean {
  if (config.chooseEvent) return welcomeEvents(data, config, now).length > 0;
  return !config.talk || openTalks(data, now).length > 0;
}

/** Checked again when sending: somebody else may have taken the last seat meanwhile. */
export function scheduleError(
  data: Offer,
  config: WelcomeConfig,
  choice: Pick<EntryRequest, "eventId" | "talkId">,
  now: Date,
): "event" | "talk" | null {
  const event = welcomeEvents(data, config, now).find((e) => e.id === choice.eventId);
  if (config.chooseEvent && !event) return "event";
  if (config.talk && !openTalks(data, now, event).some((t) => t.id === choice.talkId))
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
  /** Accepted and still a newcomer. */
  | "newcomer"
  | "member"
  | "left"
  | "declined";

export function requestStage(
  r: EntryRequest,
  data: Pick<CommunityData, "people" | "talks" | "entrySetup" | "settings">,
  now: Date,
): RequestStage {
  if (r.status === "declined") return "declined";
  if (r.status === "accepted") {
    const person = findPerson(data.people, r.personId);
    if (!person?.active) return "left";
    return person.newcomer && hasNewcomers(data.settings.modules) ? "newcomer" : "member";
  }
  if (r.kind === "registration") return "deciding";
  if (r.missedTalk) return "reschedule";
  const talk = data.talks.find((t) => t.id === r.talkId);
  if (talk) return talk.date > now ? "scheduled" : "deciding";
  return data.entrySetup.welcome.talk ? "reschedule" : "deciding";
}

export const isWaiting = (r: EntryRequest) => r.status === "waiting";

/** The talks stay in view while someone still has one, even after that way in was closed. */
export const usesTalks = ({
  entrySetup: { welcome },
  requests,
}: Pick<CommunityData, "entrySetup" | "requests">) =>
  welcome.talk && (welcome.on || requests.some((r) => isWaiting(r) && r.talkId !== undefined));

/** Waiting for the team, not for the day of the talk. */
export const needsAttention = (stage: RequestStage) =>
  stage === "deciding" || stage === "reschedule";

/** How many requests wait for the team, by any way in. */
export const waitingFor = (
  data: Pick<CommunityData, "people" | "talks" | "entrySetup" | "settings" | "requests"> & {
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

/** The form chosen was the wrong one: it goes on by the other way, with what was already answered. */
export const moveTo = (list: EntryRequest[], id: string, kind: EntryKind) =>
  patch(list, id, (r) => ({ ...r, kind, talkId: undefined, missedTalk: undefined }));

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
 * Turns the request into a registration, on the list of the event that was chosen. Nobody enters in a
 * group this way: that is done afterwards, by whoever takes care of the group.
 */
export function accept<
  T extends Pick<CommunityData, "people" | "events" | "requests" | "entrySetup" | "settings">,
>(data: T, id: string, choice: Acceptance, by: string, now: Date) {
  const r = data.requests.find((x) => x.id === id);
  if (!r || r.status !== "waiting") return data;
  const existing = findPerson(data.people, choice.joinTo);
  // One registration per telephone, whatever the screen had in hand.
  const owner = phoneOwner(data.people, r.phone, existing?.personId);
  if (owner) return data;
  const arrives = data.entrySetup[r.kind].newcomer && hasNewcomers(data.settings.modules);
  const person: Person = {
    ...(existing ?? {
      personId: newId("pessoa"),
      name: r.name,
      initials: initialsOf(r.name),
      role: "",
      privacy: { birthday: false, whatsapp: false },
      ...(arrives && { newcomer: true, newcomerSince: now }),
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
    events: data.events.map((e) =>
      r.kind === "welcome" && e.id === r.eventId && e.status === "active" && e.date > now
        ? includePerson(e, person.personId, person.name, by, now)
        : e,
    ),
    requests: patch(data.requests, id, (x) => ({
      ...x,
      status: "accepted",
      personId: person.personId,
      decidedAt: now,
      decidedBy: by,
      missedTalk: undefined,
    })),
  };
}

/* ---------- How long the answers stay ---------- */

const isExpired = (r: EntryRequest, config: EntryConfig, now: Date) =>
  Boolean(
    config.keepDays &&
    !r.erased &&
    r.decidedAt &&
    r.decidedAt.getTime() + config.keepDays * DAY_MS <= now.getTime(),
  );

/** How many requests would lose their answers with this setup. */
export const expiredCount = (
  list: EntryRequest[],
  kind: EntryKind,
  config: EntryConfig,
  now: Date,
) => list.filter((r) => r.kind === kind && isExpired(r, config, now)).length;

export const eraseExpired = (
  list: EntryRequest[],
  setup: Record<EntryKind, EntryConfig>,
  now: Date,
) =>
  list.map((r) =>
    isExpired(r, setup[r.kind], now) ? { ...r, answers: [], notes: "", erased: true } : r,
  );
