/** Brings copies made by earlier versions up to date. Goes away when there is a database. */
import { roundMoney, tierOf } from "@/domain/money";
import type {
  AccessKey,
  CommunityEvent,
  EntryKind,
  GroupMap,
  PlaceKey,
  WelcomeConfig,
} from "@/domain/types";
import type { AppState } from "@/store/state";

/** Copies made before there were ways in receive their part of the example. */
export function withEntries(saved: Partial<AppState>, fresh: AppState): Partial<AppState> {
  if (saved.requests) return saved;
  const team = saved.groups?.["acolhimento"];
  const known = new Set(saved.events?.map((e) => e.id));
  return {
    ...saved,
    events: [...(saved.events ?? []), ...fresh.events.filter((e) => e.welcome && !known.has(e.id))],
    ...(team?.accesses.includes("see_newcomers") && {
      groups: {
        ...saved.groups,
        acolhimento: { ...team, accesses: [...team.accesses, "manage_welcome"] },
      },
    }),
  };
}

/** Copies made when "Acolhida" and "Cadastro" were two resources, each with its team. */
export function withOneWelcome(copy: Partial<AppState>, fresh: AppState): Partial<AppState> {
  const { entrySetup, settings, groups } = copy;
  if (!entrySetup || !settings || !groups || "name" in entrySetup) return copy;
  type OldWay = WelcomeConfig & { name?: string; graduateAfter?: number };
  const old = entrySetup as unknown as Record<EntryKind, OldWay>;
  const { registration = false, ...modules } =
    settings.modules as AppState["settings"]["modules"] & {
      registration?: boolean;
    };
  const inUse = modules.welcome || registration;
  const way = (kind: EntryKind, on: boolean): WelcomeConfig => {
    const { name: _name, graduateAfter: _after, ...config } = old[kind];
    // Both off was the whole resource off: turned on again, it has where to enter.
    return { ...config, on: on || !inUse, newcomer: kind === "welcome" };
  };
  const { name, graduateAfter } = old.welcome;
  const menu = (settings.menu ?? fresh.settings.menu).map((key: string) =>
    key === "registration" ? "welcome" : key,
  ) as PlaceKey[];
  const access = (key: string) =>
    (key === "manage_registrations" ? "manage_welcome" : key) as AccessKey;
  return {
    ...copy,
    entrySetup: {
      name: name && name !== "Acolhida" ? name : fresh.entrySetup.name,
      graduateAfter: graduateAfter ?? fresh.entrySetup.graduateAfter,
      welcome: way("welcome", modules.welcome),
      registration: way("registration", registration),
    },
    settings: { ...settings, modules: { ...modules, welcome: inUse }, menu: [...new Set(menu)] },
    groups: Object.fromEntries(
      Object.values(groups).map((g) => [
        g.id,
        { ...g, accesses: [...new Set(g.accesses.map(access))] },
      ]),
    ) as GroupMap,
  };
}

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
