/** Brings copies made by earlier versions up to date. Goes away when there is a database. */
import { newGroup } from "@/domain/groups";
import { roundMoney, tierOf } from "@/domain/money";
import { capitalize } from "@/domain/text";
import {
  COMMUNITY,
  type AccessKey,
  type CommunityEvent,
  type EntrySetup,
  type EntryWay,
  type GroupMap,
  type PlaceKey,
} from "@/domain/types";
import { ALREADY_HERE, FIRST_TIME } from "@/example/entry-setup";
import type { AppState } from "@/store/state";

/** Copies made before there were ways in receive their part of the example. */
export function withEntries(saved: Partial<AppState>, fresh: AppState): Partial<AppState> {
  if (saved.requests) return saved;
  const team = saved.groups?.["acolhimento"];
  const known = new Set(saved.events?.map((e) => e.id));
  return {
    ...saved,
    events: [...(saved.events ?? []), ...fresh.events.filter((e) => e.welcome && !known.has(e.id))],
    ...(team?.accesses.includes("see_newcomers" as AccessKey) && {
      groups: {
        ...saved.groups,
        acolhimento: { ...team, accesses: [...team.accesses, "manage_welcome"] },
      },
    }),
  };
}

/** The two ways in there were before each community had its own. */
type OldKind = "welcome" | "registration";
type OldWay = Partial<EntryWay> & { newcomer?: boolean; name?: string; graduateAfter?: number };
type OldSetup = Record<OldKind, OldWay> & { name?: string; graduateAfter?: number };

/** Copies made when "Acolhida" and "Cadastro" were two resources, each with its team. */
export function withOneWelcome(copy: Partial<AppState>, fresh: AppState): Partial<AppState> {
  const { entrySetup, settings, groups } = copy;
  if (!entrySetup || !settings || !groups || "name" in entrySetup) return copy;
  const old = entrySetup as unknown as OldSetup;
  const { registration = false, ...modules } =
    settings.modules as AppState["settings"]["modules"] & { registration?: boolean };
  const inUse = modules.welcome || registration;
  const way = (kind: OldKind, on: boolean): OldWay => {
    const { name: _name, graduateAfter: _after, ...config } = old[kind];
    // Both off was the whole resource off: turned on again, it has where to enter.
    return { ...config, on: on || !inUse, newcomer: kind === "welcome" };
  };
  const { name, graduateAfter } = old.welcome;
  const setup: OldSetup = {
    name: name && name !== "Acolhida" ? name : fresh.entrySetup.name,
    graduateAfter: graduateAfter ?? 1,
    welcome: way("welcome", modules.welcome),
    registration: way("registration", registration),
  };
  const menu = (settings.menu ?? fresh.settings.menu).map((key: string) =>
    key === "registration" ? "welcome" : key,
  ) as PlaceKey[];
  const access = (key: string) =>
    (key === "manage_registrations" ? "manage_welcome" : key) as AccessKey;
  return {
    ...copy,
    entrySetup: setup as unknown as EntrySetup,
    settings: { ...settings, modules: { ...modules, welcome: inUse }, menu: [...new Set(menu)] },
    groups: Object.fromEntries(
      Object.values(groups).map((g) => [
        g.id,
        { ...g, accesses: [...new Set(g.accesses.map(access))] },
      ]),
    ) as GroupMap,
  };
}

const ARRIVING = "novatos";

/** Ready names there were for the mark. */
const oldNames: Record<string, string> = {
  novato: "novatos",
  visitante: "visitantes",
  candidato: "candidatos",
  interessado: "interessados",
  "novo-morador": "novos moradores",
};

/**
 * Copies made when there were always two ways in, and whoever was arriving had a mark instead of a
 * group. The mark becomes a group with the name the community used.
 */
export function withOwnWays(copy: Partial<AppState>, fresh: AppState, now: Date) {
  const { settings, groups, people } = copy;
  if (!settings || !groups || !people || !("newcomers" in settings.modules)) return copy;
  const { newcomerTerm, ...kept } = settings as typeof settings & {
    newcomerTerm?: string | { one: string; many: string };
  };
  const { newcomers, ...modules } = settings.modules as typeof settings.modules & {
    newcomers: boolean;
  };
  type OldPerson = (typeof people)[number] & { newcomer?: boolean; newcomerSince?: Date };
  const marked = (people as OldPerson[]).filter((p) => newcomers && p.newcomer);
  const arriving = new Set(marked.map((p) => p.personId));
  const old = copy.entrySetup as unknown as OldSetup | undefined;
  const after = old?.graduateAfter ?? 1;

  const way = (kind: OldKind, base: EntryWay): EntryWay => {
    const { newcomer, ...config } = old![kind];
    return { ...base, ...config, group: newcomers && newcomer ? ARRIVING : undefined };
  };
  const [first, second] = fresh.entrySetup.ways as [EntryWay, EntryWay];
  const team = Object.values(groups).filter((g) =>
    g.accesses.some((key) => ["manage_welcome", "see_newcomers"].includes(key)),
  );
  const admins = [...new Set([...groups[COMMUNITY]!.admins, ...team.flatMap((g) => g.admins)])];
  return {
    ...copy,
    people: (people as OldPerson[]).map(({ newcomer: _mark, newcomerSince: _since, ...p }) => p),
    settings: { ...kept, modules },
    groups: {
      ...(Object.fromEntries(
        Object.values(groups).map((g) => [
          g.id,
          { ...g, accesses: g.accesses.filter((key: string) => key !== "see_newcomers") },
        ]),
      ) as GroupMap),
      ...(newcomers && {
        [ARRIVING]: newGroup({
          id: ARRIVING,
          name: capitalize(
            typeof newcomerTerm === "object"
              ? newcomerTerm.many
              : (oldNames[newcomerTerm ?? ""] ?? "recém-chegados"),
          ),
          description: "Quem está chegando.",
          icon: { kind: "icon", name: "sparkle" },
          visibility: "private",
          mode: "managed",
          members: [...arriving],
          joined: Object.fromEntries(marked.map((p) => [p.personId, p.newcomerSince ?? now])),
          stay: after ? { unit: "events", count: after } : undefined,
          apart: true,
          hidesMembers: true,
          admins,
        }),
      }),
    },
    ...(old && {
      entrySetup: {
        name: old.name ?? fresh.entrySetup.name,
        ways: [way("welcome", first), way("registration", second)],
      },
    }),
    ...(copy.requests && {
      requests: copy.requests.map((request) => {
        const { kind, ...r } = request as typeof request & { kind?: OldKind };
        return {
          ...r,
          way: kind === "registration" ? ALREADY_HERE : FIRST_TIME,
          ...(r.personId && arriving.has(r.personId) && { groupId: ARRIVING }),
        };
      }),
    }),
  };
}

/** Copies made when the community and each group had starting points for new events. */
export const withoutEventDefaults = (groups: GroupMap) =>
  Object.fromEntries(
    Object.entries(groups).map(([id, group]) => {
      const { controls: _controls, ...kept } = group as typeof group & { controls?: unknown };
      return [id, kept];
    }),
  ) as GroupMap;

/** Copies made when a payment was only a yes/no for each person and each guest. */
export function withPayments(events: CommunityEvent[]): CommunityEvent[] {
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
