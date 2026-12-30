import { COMMUNITY, type EventControls, type GroupId } from "@/data/community";
import type { SymbolValue } from "@/lib/symbols";

export type Visibility = "public" | "private";
/** open: join/leave · managed: added by managers · all: everyone · groups: derived from other groups. */
export type ParticipationMode = "open" | "managed" | "all" | "groups";
export type ColorKey = "primary" | "jovens" | "coral" | "acolhimento" | "oracao" | "convivencia";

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

export const accessKeys: AccessKey[] = [
  "see_all_events",
  "manage_events",
  "manage_attendance",
  "manage_payments",
  "manage_templates",
  "see_newcomers",
  "manage_people",
  "manage_community",
  "manage_groups",
];

/** Accesses that only make sense together with another one. */
export const implied: Partial<Record<AccessKey, AccessKey[]>> = {
  manage_events: ["see_all_events"],
  manage_attendance: ["see_all_events"],
  manage_payments: ["see_all_events"],
};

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

export const isAutomatic = (mode: ParticipationMode) => mode === "all" || mode === "groups";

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
  return [...result];
}

/** True when `from` derives its participants (directly or indirectly) from `target`. */
export function dependsOn(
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

export const isGeneralAdmin = (all: GroupMap, person: string) =>
  Boolean(all[COMMUNITY]?.admins.includes(person));

/** Union of what every group of the person gives. No group ever takes an access away. */
export function accessesOf(all: GroupMap, person: string, everyone: string[]): Set<AccessKey> {
  if (isGeneralAdmin(all, person)) return new Set(accessKeys);
  const result = new Set<AccessKey>();
  for (const group of Object.values(all)) {
    if (group.archived || !group.accesses.length) continue;
    if (!effectiveMembers(all, group.id, everyone).includes(person)) continue;
    for (const key of group.accesses) {
      result.add(key);
      implied[key]?.forEach((extra) => result.add(extra));
    }
  }
  return result;
}

/** Someone may only hand out accesses they have, so nobody can raise their own power. */
export function controlsAccesses(all: GroupMap, id: GroupId, person: string, everyone: string[]) {
  const mine = accessesOf(all, person, everyone);
  return (
    id !== COMMUNITY &&
    mine.has("manage_groups") &&
    (all[id]?.accesses ?? []).every((key) => mine.has(key))
  );
}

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

export interface AccessChange {
  visibility: Visibility;
  mode: ParticipationMode;
  sources: GroupId[];
}

export function applyAccess(
  all: GroupMap,
  id: GroupId,
  change: AccessChange,
  everyone: string[],
): GroupMap {
  const before = all[id]!;
  const members =
    isAutomatic(before.mode) && !isAutomatic(change.mode)
      ? effectiveMembers(all, id, everyone)
      : before.members;
  const sources =
    change.mode === "groups" ? change.sources.filter((s) => sourceAllowed(all, id, s)) : [];
  return normalizeRoles({ ...all, [id]: { ...before, ...change, sources, members } }, everyone);
}

/** People who would stop participating, and the responsibles among them. */
export function accessImpact(all: GroupMap, id: GroupId, change: AccessChange, everyone: string[]) {
  const before = effectiveMembers(all, id, everyone);
  const after = new Set(effectiveMembers(applyAccess(all, id, change, everyone), id, everyone));
  const leaving = before.filter((p) => !after.has(p));
  const losingRoles = leaving.filter((p) => all[id]!.responsibles.includes(p));
  return { leaving, losingRoles, joining: [...after].filter((p) => !before.includes(p)) };
}

export function removeMember(
  all: GroupMap,
  id: GroupId,
  person: string,
  everyone: string[],
): GroupMap {
  const group = all[id]!;
  return normalizeRoles(
    { ...all, [id]: { ...group, members: group.members.filter((p) => p !== person) } },
    everyone,
  );
}

export function isValidWhatsappLink(value: string) {
  return /^https:\/\/chat\.whatsapp\.com\/(invite\/)?[A-Za-z0-9]{8,}\/?$/.test(value.trim());
}

/** Turning on the first access makes the group managed, keeping whoever participates today. */
export function applyAccesses(
  all: GroupMap,
  id: GroupId,
  accesses: AccessKey[],
  everyone: string[],
): GroupMap {
  const group = all[id]!;
  const base =
    accesses.length && group.mode !== "managed"
      ? applyAccess(
          all,
          id,
          { visibility: group.visibility, mode: "managed", sources: [] },
          everyone,
        )
      : all;
  return { ...base, [id]: { ...base[id]!, accesses } };
}

export function groupPermissions(all: GroupMap, id: GroupId, viewer: string, everyone: string[]) {
  const group = all[id]!;
  const global = id === COMMUNITY;
  const mine = accessesOf(all, viewer, everyone);
  const general = isGeneralAdmin(all, viewer);
  const isMember = effectiveMembers(all, id, everyone).includes(viewer);
  const isAdmin = !global && group.admins.includes(viewer);
  const controller = controlsAccesses(all, id, viewer, everyone);
  const community = global && mine.has("manage_community");
  const manager = isAdmin || controller;
  const powered = group.accesses.length > 0;
  const live = !group.archived;
  const manual = group.mode === "open" || group.mode === "managed";
  return {
    isMember,
    isAdmin,
    manager,
    canSee: live
      ? group.visibility === "public" || isMember || manager || mine.has("manage_groups")
      : mine.has("manage_groups"),
    viewParticipants: global ? mine.has("manage_people") : isMember || manager,
    viewAdmins: global ? general : manager,
    viewResponsibles: true,
    // Including someone in a group with accesses gives power, so it follows the accesses rule.
    editParticipants: !global && manual && (powered ? controller : manager),
    editResponsibles: manager || community,
    assignAdmins: global ? general : controller || (isAdmin && group.grants.assignAdmins),
    editProfile: manager || community,
    editControls: manager || community,
    editAccess: !global && (controller || (isAdmin && group.grants.editAccess && !powered)),
    manageAccesses: controller,
    /** Shield and list of accesses: only for whoever controls them. */
    seeAccesses: mine.has("manage_groups"),
    canJoin:
      live &&
      !global &&
      !powered &&
      group.mode === "open" &&
      group.visibility === "public" &&
      !isMember,
    canLeave: !global && manual && isMember,
    viewWhatsapp: Boolean(group.whatsapp) && (isMember || manager),
  };
}

export type GroupPermissions = ReturnType<typeof groupPermissions>;

/** Groups that automatically take their participants from this one. */
export const dependents = (all: GroupMap, id: GroupId) =>
  Object.values(all).filter((g) => !g.archived && g.mode === "groups" && g.sources.includes(id));

/**
 * Registration data of someone with more power is out of reach: the telephone will be the login,
 * so changing it would be a way of taking over the account.
 */
export function canEditPerson(all: GroupMap, viewer: string, target: string, everyone: string[]) {
  const mine = accessesOf(all, viewer, everyone);
  if (!mine.has("manage_people")) return false;
  if (isGeneralAdmin(all, target)) return isGeneralAdmin(all, viewer);
  return [...accessesOf(all, target, everyone)].every((key) => mine.has(key));
}

/** Where each access of a person comes from. */
export function accessSources(all: GroupMap, person: string, everyone: string[]) {
  const sources = new Map<AccessKey, GroupId[]>();
  const add = (key: AccessKey, id: GroupId) => {
    const list = sources.get(key) ?? [];
    if (!list.includes(id)) sources.set(key, [...list, id]);
  };
  if (isGeneralAdmin(all, person)) accessKeys.forEach((key) => add(key, COMMUNITY));
  for (const group of Object.values(all)) {
    if (group.archived || !effectiveMembers(all, group.id, everyone).includes(person)) continue;
    for (const key of group.accesses) {
      add(key, group.id);
      implied[key]?.forEach((extra) => add(extra, group.id));
    }
  }
  return accessKeys.flatMap((key) => {
    const from = sources.get(key);
    return from ? [{ key, from }] : [];
  });
}
