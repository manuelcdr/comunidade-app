import type { GroupId } from "@/data/community";
import type { SymbolValue } from "@/lib/symbols";

export type Visibility = "public" | "private";
/** open: join/leave · managed: added by managers · all: everyone · groups: derived from other groups. */
export type ParticipationMode = "open" | "managed" | "all" | "groups";
export type ColorKey = "primary" | "jovens" | "coral" | "acolhimento" | "oracao" | "convivencia";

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
  admins: string[];
  responsibles: string[];
  grants: GroupGrants;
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
  if (group.mode === "all") return [...everyone];
  if (group.mode !== "groups") return [...new Set(group.members)];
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
  if (group.mode !== "groups" || seen.has(from)) return false;
  seen.add(from);
  return group.sources.some((source) => source === target || dependsOn(all, source, target, seen));
}

export function sourceAllowed(all: GroupMap, id: GroupId, source: GroupId) {
  return source !== id && source !== "comunidade" && !dependsOn(all, source, id);
}

/** Roles always belong to current participants. */
export function normalizeRoles(all: GroupMap, everyone: string[]): GroupMap {
  const result = { ...all };
  for (const id of Object.keys(all) as GroupId[]) {
    const members = new Set(effectiveMembers(all, id, everyone));
    const group = all[id];
    result[id] = {
      ...group,
      admins: group.admins.filter((p) => members.has(p)),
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
  const before = all[id];
  const members =
    isAutomatic(before.mode) && !isAutomatic(change.mode)
      ? effectiveMembers(all, id, everyone)
      : before.members;
  const sources =
    change.mode === "groups" ? change.sources.filter((s) => sourceAllowed(all, id, s)) : [];
  return normalizeRoles({ ...all, [id]: { ...before, ...change, sources, members } }, everyone);
}

/** People who would stop participating, and those among them who would lose roles. */
export function accessImpact(all: GroupMap, id: GroupId, change: AccessChange, everyone: string[]) {
  const before = effectiveMembers(all, id, everyone);
  const after = new Set(effectiveMembers(applyAccess(all, id, change, everyone), id, everyone));
  const leaving = before.filter((p) => !after.has(p));
  const losingRoles = leaving.filter(
    (p) => all[id].admins.includes(p) || all[id].responsibles.includes(p),
  );
  return { leaving, losingRoles, joining: [...after].filter((p) => !before.includes(p)) };
}

export function removeMember(
  all: GroupMap,
  id: GroupId,
  person: string,
  everyone: string[],
): GroupMap {
  const group = all[id];
  return normalizeRoles(
    { ...all, [id]: { ...group, members: group.members.filter((p) => p !== person) } },
    everyone,
  );
}

export function isValidWhatsappLink(value: string) {
  return /^https:\/\/chat\.whatsapp\.com\/(invite\/)?[A-Za-z0-9]{8,}\/?$/.test(value.trim());
}

export function groupPermissions(
  all: GroupMap,
  id: GroupId,
  viewer: string,
  communityAdmin: boolean,
  everyone: string[],
) {
  const group = all[id];
  const global = id === "comunidade";
  const isMember = effectiveMembers(all, id, everyone).includes(viewer);
  const isAdmin = !global && group.admins.includes(viewer);
  const manager = isAdmin || communityAdmin;
  const manual = group.mode === "open" || group.mode === "managed";
  return {
    isMember,
    isAdmin,
    manager,
    canSee: group.visibility === "public" || isMember || manager,
    viewParticipants: global ? communityAdmin : isMember || manager,
    viewAdmins: manager,
    viewResponsibles: true,
    editParticipants: !global && manual && manager,
    editResponsibles: manager,
    assignAdmins: communityAdmin || (isAdmin && group.grants.assignAdmins),
    editProfile: manager,
    editAccess: !global && (communityAdmin || (isAdmin && group.grants.editAccess)),
    manageGrants: !global && communityAdmin,
    canJoin: !global && group.mode === "open" && group.visibility === "public" && !isMember,
    canLeave: !global && manual && isMember,
    viewWhatsapp: Boolean(group.whatsapp) && (isMember || manager),
  };
}

export type GroupPermissions = ReturnType<typeof groupPermissions>;
