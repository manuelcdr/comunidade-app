import type { ColorKey } from "@/lib/group-rules";
import type { SymbolValue } from "@/lib/symbols";

export type GroupId = string;
/** The fixed group that gathers every active person. Its admins are the general administration. */
export const COMMUNITY: GroupId = "comunidade";

export interface Person {
  personId: string;
  name: string;
  /** How the person likes to be called. */
  nickname?: string | undefined;
  initials: string;
  phone: string;
  /** Free description shown in the profile ("Coral · Regente"). Never grants access. */
  role: string;
  /** Preset key ("lucia") or an image URL. */
  photo?: string | undefined;
  /** "YYYY-MM-DD"; the year is never shown to other people. */
  birthday?: string | undefined;
  newcomer?: boolean | undefined;
  active: boolean;
  privacy: { birthday: boolean; whatsapp: boolean };
}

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
  /** Preset key ("bread" | "music") or an image URL chosen during editing. */
  cover?: string | undefined;
  confirmationsOpen: boolean;
  capacity?: number | undefined;
  deadline?: Date | undefined;
  /** Own visual identity; falls back to the main group. Changing audience never changes it. */
  symbol?: SymbolValue | undefined;
  color?: ColorKey | undefined;
  log: PresenceLog[];
}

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
  theme: string;
  /** How this community calls its events. */
  term: string;
  modules: Record<ModuleKey, boolean>;
  links: UsefulLink[];
}

export const defaultControls: EventControls = {
  attendance: false,
  payment: false,
  guests: false,
  guestLimit: 2,
  showConfirmed: "list",
};

export const mainGroup = (e: Pick<CommunityEvent, "audience">): GroupId =>
  e.audience[0] ?? COMMUNITY;
