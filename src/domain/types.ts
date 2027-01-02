/** Vocabulary of the app. Types only (plus the id of the fixed group): every layer may import it. */

/* ---------- Look ---------- */

/** Icons are stored by catalog name; emojis by the full Unicode sequence, never normalized. */
export type SymbolValue =
  { kind: "icon"; name: string } | { kind: "emoji"; value: string; label: string };

/** Fixed palette. The keys come from the first example groups; labels are in `lib/colors.ts`. */
export type ColorKey = "primary" | "jovens" | "coral" | "acolhimento" | "oracao" | "convivencia";

/* ---------- People ---------- */

export interface Person {
  personId: string;
  name: string;
  /** How the person likes to be called. */
  nickname?: string | undefined;
  initials: string;
  phone: string;
  /** False when the number only takes calls. Older registrations never say: they have WhatsApp. */
  whatsapp?: boolean | undefined;
  /** Free description shown in the profile ("Coral · Regente"). Never grants access. */
  role: string;
  /** Key of an example picture ("lucia") or an image URL. */
  photo?: string | undefined;
  /** "YYYY-MM-DD"; the year is never shown to other people. */
  birthday?: string | undefined;
  /** Somebody else created it: the person still has to check it and choose what to show. */
  incomplete?: boolean | undefined;
  active: boolean;
  privacy: { birthday: boolean; whatsapp: boolean };
}

/* ---------- Groups ---------- */

export type GroupId = string;
/** The fixed group that gathers every active person. Its admins are the general administration. */
export const COMMUNITY: GroupId = "comunidade";

export type Visibility = "public" | "private";
/** open: join/leave · managed: added by managers · all: everyone · groups: derived from other groups. */
export type ParticipationMode = "open" | "managed" | "all" | "groups";

/** What a group lets its participants do across the community. */
export type AccessKey =
  | "see_all_events"
  | "manage_events"
  | "manage_attendance"
  | "manage_payments"
  | "manage_templates"
  | "manage_welcome"
  | "manage_people"
  | "manage_community"
  | "manage_groups";

export interface GroupGrants {
  /** Group admins may assign other group admins. */
  assignAdmins: boolean;
  /** Group admins may change visibility and participation. */
  editAccess: boolean;
}

/** How long a person stays in a group before leaving it by themself. */
export interface Stay {
  unit: "events" | "weeks" | "months";
  count: number;
  /** Group the person goes to afterwards. */
  next?: GroupId | undefined;
}

export interface GroupState {
  id: GroupId;
  name: string;
  description: string;
  icon: SymbolValue;
  color: ColorKey;
  whatsapp?: string | undefined;
  visibility: Visibility;
  mode: ParticipationMode;
  sources: GroupId[];
  /** Manual members; ignored by automatic modes. */
  members: string[];
  /** Without it, people stay until someone takes them out. Only where people are included by hand. */
  stay?: Stay | undefined;
  /** When each one entered, while there is a `stay` to count. */
  joined?: Record<string, Date> | undefined;
  /** Shown apart in the lists of who confirmed, with the names only for who takes care of it. */
  apart?: boolean | undefined;
  /** Who takes part does not see who else does. */
  hidesMembers?: boolean | undefined;
  /** People taken out by hand of a group that derives from others ("groups" only). */
  leftOut?: string[] | undefined;
  /** Admins do not have to participate. Admins of COMMUNITY are the general administration. */
  admins: string[];
  /** Real-life references; always participants. */
  responsibles: string[];
  grants: GroupGrants;
  /** Powers given to every participant. Groups with accesses are always "managed". */
  accesses: AccessKey[];
  /** Starting point for new events of this group. */
  controls: EventControls;
  archived?: boolean | undefined;
}

export type GroupMap = Record<GroupId, GroupState>;

/* ---------- Events ---------- */

/** Contact snapshot stored in the event: never changes by itself and never grants access. */
export interface EventContact {
  personId?: string | undefined;
  name: string;
  role: string;
  phone: string;
  whatsapp?: boolean | undefined;
  photo?: string | undefined;
}

export interface PriceTier {
  id: string;
  label: string;
  /** In reais. */
  amount: number;
}

export type Contribution =
  { kind: "gratuito" } | { kind: "voluntario" } | { kind: "valor"; tiers: PriceTier[] };

/** What each event keeps track of. Filled from the level above on creation, then independent. */
export interface EventControls {
  /** Record who actually came. */
  attendance: boolean;
  /** Track what was received; meaningless in a free event. */
  payment: boolean;
  guests: boolean;
  /** Maximum guests per person. */
  guestLimit: number;
  /** What participants see about who confirmed. */
  showConfirmed: "list" | "count" | "none";
}

export interface Guest {
  id: string;
  name: string;
  tierId?: string | undefined;
  attended?: boolean | undefined;
}

/** What was received from a person and their guests, whatever the amount. */
export interface Payment {
  /** In reais. Without it, contributed to a voluntary event and nobody wrote how much. */
  amount?: number;
  /** Part of the price that was agreed not to be paid. */
  waived?: number;
}

export interface Confirmation {
  personId: string;
  tierId?: string | undefined;
  guests: Guest[];
  attended?: boolean | undefined;
  payment?: Payment | undefined;
  /** Something to remember about this person in this event. Only who takes care of the list sees it. */
  note?: string | undefined;
}

/** What is left as it was is not in the object. */
export interface LineAdjustment {
  payment?: Payment | undefined;
  note?: string;
}

/** Trace of presence changes, shown to whoever manages presence. */
export interface PresenceLog {
  id: string;
  at: Date;
  by: string;
  text: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  date: Date;
  location: string;
  contribution: Contribution;
  /** [COMMUNITY] or one or more groups. The first one is the main group. */
  audience: GroupId[];
  status: "active" | "canceled";
  cancelReason?: string | undefined;
  confirmations: Confirmation[];
  controls: EventControls;
  guidance: string[];
  contacts: EventContact[];
  /** Key of an example picture ("bread" | "music") or an image URL. */
  cover?: string | undefined;
  confirmationsOpen: boolean;
  /** Offered in the public page to whoever is arriving. */
  welcome?: boolean | undefined;
  capacity?: number | undefined;
  deadline?: Date | undefined;
  /** Own visual identity; falls back to the main group. Changing audience never changes it. */
  symbol?: SymbolValue | undefined;
  color?: ColorKey | undefined;
  log: PresenceLog[];
}

/** Reusable starting configuration. Never holds dates, absolute deadlines or presence records. */
export interface EventTemplate {
  id: string;
  title: string;
  symbol?: SymbolValue | undefined;
  color?: ColorKey | undefined;
  cover?: string | undefined;
  location: string;
  /** Usual time, "HH:MM" in São Paulo. */
  time?: string | undefined;
  contribution: Contribution;
  guidance: string[];
  capacity?: number | undefined;
  confirmationsOpen: boolean;
  welcome?: boolean | undefined;
  organizers: EventContact[];
  /** Suggested audience only; the template stays available to everyone allowed to use templates. */
  audience: GroupId[];
  /** Explicit choices of the template win over the defaults of the group. */
  controls: EventControls;
}

/* ---------- Community ---------- */

/** Resources with a screen of their own, which the community puts in the bottom menu or not. */
export type PlaceKey = "events" | "birthdays" | "links" | "welcome";

/**
 * Everything a community may turn off. The ones without a screen belong to events and are set up
 * there.
 */
export type ModuleKey = PlaceKey | "guests" | "payments";

export interface UsefulLink {
  id: string;
  title: string;
  /** link: opens an address · copy: copies the value (ex.: chave Pix). */
  kind: "link" | "copy";
  value: string;
  symbol: SymbolValue;
}

/** How a community calls something. Gender drives the agreement of the surrounding words. */
export interface Term {
  one: string;
  many: string;
  feminine: boolean;
}

/** Key of a ready list of `domain/terms.ts`, or the community's own words. */
export type TermChoice = string | Term;

export interface CommunitySettings {
  name: string;
  tagline: string;
  /** Falls back to the default mark. */
  symbol?: SymbolValue | undefined;
  /** Key of `lib/theme.ts`. */
  theme: string;
  /** How this community calls its events. Ready ones: `terms`. */
  term: TermChoice;
  modules: Record<ModuleKey, boolean>;
  /** Bottom menu, in order; the first one opens the app. Read with `domain/places.ts`. */
  menu: PlaceKey[];
  links: UsefulLink[];
}

/* ---------- Ways in ---------- */

/** Also the last part of its public address, so it never changes. */
export type WayId = string;

export type QuestionKind = "short" | "long" | "yesno" | "one" | "many" | "date" | "number";

export interface Question {
  id: string;
  kind: QuestionKind;
  label: string;
  help: string;
  required: boolean;
  /** Only the team that takes care of the requests sees the answer. */
  reserved: boolean;
  /** Choices of "one" and "many". */
  options: string[];
  /** What to ask after a "Sim". Empty: nothing else. */
  detail: string;
}

export interface FormStep {
  id: string;
  title: string;
  questions: Question[];
}

/**
 * One way into the community, with its own link, questions and rules. What it is for is up to the
 * community: the app only knows whether there is a talk before someone decides.
 */
export interface EntryWay {
  id: WayId;
  name: string;
  /** Whether its public page is in use. */
  on: boolean;
  /** Taken out of use for good; it stays while there are requests that came by it. */
  removed?: boolean | undefined;
  /** Group of whoever enters this way, besides the community. */
  group?: GroupId | undefined;
  /** Also asks for what goes in the profile; otherwise the person completes it after entering. */
  profile: boolean;
  /** Text of the button in the public page ("Quero conhecer"). */
  invite: string;
  title: string;
  intro: string;
  steps: FormStep[];
  /** What the person has to agree with before sending. */
  declaration: string;
  /** Shown after sending. */
  farewell: string;
  /** How many days the answers and notes stay after the decision; 0 keeps them. */
  keepDays: number;
  /** Shown instead of the button while there is no date to choose. */
  closedText: string;
  /** A talk before taking part. */
  talk: boolean;
  /** How the community calls it. Ready ones: `talkTerms`. */
  talkTerm: TermChoice;
  /** What to expect of the talk ("Por vídeo, em grupo, cerca de 1 hora."). */
  talkInfo: string;
  /** The person chooses the first event. */
  chooseEvent: boolean;
  /** leader: only whoever leads the talk (and the general administration) sees the answers. */
  answersFor: "team" | "leader";
}

/** The resource that receives people ("Acolhimento"). */
export interface EntrySetup {
  /** What the community calls it. */
  name: string;
  /** In the order they are offered. Never empty. */
  ways: EntryWay[];
}

/** A time offered for the talk with whoever is arriving. */
export interface Talk {
  id: string;
  date: Date;
  leaderId: string;
  capacity: number;
  /** "Por vídeo", "Sala 1"… */
  place: string;
  closed: boolean;
  /** Offered only in this way in; without it, in every one that has a talk. */
  way?: WayId | undefined;
}

/** Copied from the question when it was answered, so later changes in the form never touch it. */
export interface Answer {
  label: string;
  text: string;
  reserved: boolean;
}

export interface EntryRequest {
  id: string;
  way: WayId;
  at: Date;
  name: string;
  phone: string;
  whatsapp: boolean;
  answers: Answer[];
  /** The declaration as it was when the person agreed. */
  agreed: string;
  /** When the way in asks for it: what the person already chose for the own profile. */
  profile?: Pick<Person, "nickname" | "birthday" | "photo" | "privacy"> | undefined;
  eventId?: string | undefined;
  talkId?: string | undefined;
  missedTalk?: boolean | undefined;
  status: "waiting" | "accepted" | "declined";
  decidedAt?: Date | undefined;
  decidedBy?: string | undefined;
  /** Whose registration came out of it. */
  personId?: string | undefined;
  /** Group the person entered, when it was accepted. */
  groupId?: GroupId | undefined;
  notes: string;
  notesBy?: string | undefined;
  notesAt?: Date | undefined;
  /** The time chosen by the community passed: answers and notes were deleted. */
  erased?: boolean | undefined;
}

/** Everything one community keeps. The future database will hold exactly this. */
export interface CommunityData {
  people: Person[];
  groups: GroupMap;
  events: CommunityEvent[];
  templates: EventTemplate[];
  settings: CommunitySettings;
  entrySetup: EntrySetup;
  talks: Talk[];
  requests: EntryRequest[];
}
