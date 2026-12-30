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
  /** Free description shown in the profile ("Coral · Regente"). Never grants access. */
  role: string;
  /** Key of an example picture ("lucia") or an image URL. */
  photo?: string | undefined;
  /** "YYYY-MM-DD"; the year is never shown to other people. */
  birthday?: string | undefined;
  newcomer?: boolean | undefined;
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
  | "see_newcomers"
  | "manage_people"
  | "manage_community"
  | "manage_groups";

export interface GroupGrants {
  /** Group admins may assign other group admins. */
  assignAdmins: boolean;
  /** Group admins may change visibility and participation. */
  editAccess: boolean;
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
  /** Track paid/pending; only meaningful when the event has a price. */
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
  paid?: boolean | undefined;
}

export interface Confirmation {
  personId: string;
  tierId?: string | undefined;
  guests: Guest[];
  attended?: boolean | undefined;
  paid?: boolean | undefined;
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
  organizers: EventContact[];
  /** Suggested audience only; the template stays available to everyone allowed to use templates. */
  audience: GroupId[];
  /** Explicit choices of the template win over the defaults of the group. */
  controls: EventControls;
}

/* ---------- Community ---------- */

export type ModuleKey = "birthdays" | "links" | "guests" | "payments" | "newcomers";

export interface UsefulLink {
  id: string;
  title: string;
  /** link: opens an address · copy: copies the value (ex.: chave Pix). */
  kind: "link" | "copy";
  value: string;
  symbol: SymbolValue;
}

export interface CommunitySettings {
  name: string;
  tagline: string;
  /** Falls back to the default mark. */
  symbol?: SymbolValue | undefined;
  /** Key of `lib/theme.ts`. */
  theme: string;
  /** How this community calls its events. Key of `domain/terms.ts`. */
  term: string;
  modules: Record<ModuleKey, boolean>;
  links: UsefulLink[];
}

/** Everything one community keeps. The future database will hold exactly this. */
export interface CommunityData {
  people: Person[];
  groups: GroupMap;
  events: CommunityEvent[];
  templates: EventTemplate[];
  settings: CommunitySettings;
}
