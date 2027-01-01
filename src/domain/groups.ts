import { byName, listText, plain } from "@/domain/text";
import {
  COMMUNITY,
  type GroupId,
  type GroupMap,
  type GroupState,
  type ParticipationMode,
  type Visibility,
} from "@/domain/types";

/** The group, or the whole community when it no longer exists. */
export const groupOrCommunity = (all: GroupMap, id: GroupId | undefined): GroupState =>
  (id ? all[id] : undefined) ?? all[COMMUNITY]!;

/** Searches regular groups by name; the whole community is always presented apart. */
export function findGroups(all: GroupMap, query: string): GroupState[] {
  const term = plain(query);
  return Object.values(all)
    .filter((g) => g.id !== COMMUNITY && plain(g.name).includes(term))
    .sort(byName);
}

export function isValidWhatsappLink(value: string) {
  return /^https:\/\/chat\.whatsapp\.com\/(invite\/)?[A-Za-z0-9]{8,}\/?$/.test(value.trim());
}

/* ---------- Who participates ---------- */

export const isAutomatic = (mode: ParticipationMode) => mode === "all" || mode === "groups";

/** Who takes part today, following the groups this one derives from. `seen` stops loops. */
export function effectiveMembers(
  all: GroupMap,
  id: GroupId,
  everyone: string[],
  seen: Set<GroupId> = new Set(),
): string[] {
  const group = all[id];
  if (!group) return [];
  if (group.mode === "all") return [...everyone];
  if (group.mode !== "groups")
    return [...new Set(group.members)].filter((person) => everyone.includes(person));
  if (seen.has(id)) return [];
  const next = new Set(seen).add(id);
  const result = new Set<string>();
  for (const source of group.sources) {
    if (source === id) continue;
    for (const person of effectiveMembers(all, source, everyone, next)) result.add(person);
  }
  for (const person of group.leftOut ?? []) result.delete(person);
  return [...result];
}

/** Who would take part automatically, but was taken out by hand. */
export function leftOutOf(all: GroupMap, id: GroupId, everyone: string[]): string[] {
  const group = all[id]!;
  if (group.mode !== "groups" || !group.leftOut?.length) return [];
  const without = { ...all, [id]: { ...group, leftOut: [] } };
  const derived = effectiveMembers(without, id, everyone);
  return group.leftOut.filter((person) => derived.includes(person));
}

/** True when `from` derives its participants (directly or indirectly) from `target`. */
function dependsOn(
  all: GroupMap,
  from: GroupId,
  target: GroupId,
  seen: Set<GroupId> = new Set(),
): boolean {
  const group = all[from];
  if (!group || group.mode !== "groups" || seen.has(from)) return false;
  seen.add(from);
  return group.sources.some((source) => source === target || dependsOn(all, source, target, seen));
}

export function sourceAllowed(all: GroupMap, id: GroupId, source: GroupId) {
  return (
    source !== id && source !== COMMUNITY && !all[source]?.archived && !dependsOn(all, source, id)
  );
}

/** "Jovens e Coral": the groups this one takes its participants from. */
export const sourceNames = (all: GroupMap, group: GroupState) =>
  listText(group.sources.map((id) => all[id]?.name ?? "outro grupo"));

/** Of those groups, only the ones this person is in. */
export const sourceNamesOf = (
  all: GroupMap,
  group: GroupState,
  person: string,
  everyone: string[],
) =>
  sourceNames(all, {
    ...group,
    sources: group.sources.filter((id) => effectiveMembers(all, id, everyone).includes(person)),
  });

/** Groups that automatically take their participants from this one. */
export const dependents = (all: GroupMap, id: GroupId) =>
  Object.values(all).filter((g) => !g.archived && g.mode === "groups" && g.sources.includes(id));

/* ---------- Changes (pure: always return a new map) ---------- */

/** Responsibles are always participants; admins only have to be active people. */
export function normalizeRoles(all: GroupMap, everyone: string[]): GroupMap {
  const result = { ...all };
  for (const id of Object.keys(all)) {
    const members = new Set(effectiveMembers(all, id, everyone));
    const group = all[id]!;
    result[id] = {
      ...group,
      admins: group.admins.filter((p) => everyone.includes(p)),
      responsibles: group.responsibles.filter((p) => members.has(p)),
    };
  }
  return result;
}

/** Who finds the group and how people join it. */
export interface Participation {
  visibility: Visibility;
  mode: ParticipationMode;
  sources: GroupId[];
}

/** Leaving an automatic mode keeps, as manual members, whoever participates at that moment. */
export function changeParticipation(
  all: GroupMap,
  id: GroupId,
  change: Participation,
  everyone: string[],
): GroupMap {
  const before = all[id]!;
  const members =
    isAutomatic(before.mode) && !isAutomatic(change.mode)
      ? effectiveMembers(all, id, everyone)
      : before.members;
  const sources =
    change.mode === "groups" ? change.sources.filter((s) => sourceAllowed(all, id, s)) : [];
  const leftOut = change.mode === "groups" ? before.leftOut : undefined;
  return normalizeRoles(
    { ...all, [id]: { ...before, ...change, sources, members, leftOut } },
    everyone,
  );
}

/** People who would stop participating, and the responsibles among them. */
export function participationImpact(
  all: GroupMap,
  id: GroupId,
  change: Participation,
  everyone: string[],
) {
  const before = effectiveMembers(all, id, everyone);
  const after = new Set(
    effectiveMembers(changeParticipation(all, id, change, everyone), id, everyone),
  );
  const leaving = before.filter((p) => !after.has(p));
  const losingRoles = leaving.filter((p) => all[id]!.responsibles.includes(p));
  return { leaving, losingRoles, joining: [...after].filter((p) => !before.includes(p)) };
}

/** In a group that derives from others, including means bringing back who had been taken out. */
export function addMembers(all: GroupMap, id: GroupId, people: string[]): GroupMap {
  const group = all[id]!;
  const change =
    group.mode === "groups"
      ? { leftOut: group.leftOut?.filter((p) => !people.includes(p)) }
      : { members: [...new Set([...group.members, ...people])] };
  return { ...all, [id]: { ...group, ...change } };
}

/** In a group that derives from others, the person stays out even while in those groups. */
export function removeMember(
  all: GroupMap,
  id: GroupId,
  person: string,
  everyone: string[],
): GroupMap {
  const group = all[id]!;
  const change =
    group.mode === "groups"
      ? { leftOut: [...new Set([...(group.leftOut ?? []), person])] }
      : { members: group.members.filter((p) => p !== person) };
  return normalizeRoles({ ...all, [id]: { ...group, ...change } }, everyone);
}

/** Other groups the person leaves together, because they derive from this one. */
export function alsoLeaves(all: GroupMap, id: GroupId, person: string, everyone: string[]) {
  const after = removeMember(all, id, person, everyone);
  return Object.values(all).filter(
    (g) =>
      g.id !== id &&
      !g.archived &&
      effectiveMembers(all, g.id, everyone).includes(person) &&
      !effectiveMembers(after, g.id, everyone).includes(person),
  );
}
