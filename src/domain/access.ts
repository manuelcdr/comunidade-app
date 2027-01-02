import { changeParticipation, effectiveMembers } from "@/domain/groups";
import {
  COMMUNITY,
  type AccessKey,
  type GroupId,
  type GroupMap,
  type ModuleKey,
} from "@/domain/types";

export const accessKeys: AccessKey[] = [
  "see_all_events",
  "manage_events",
  "manage_attendance",
  "manage_payments",
  "manage_templates",
  "see_newcomers",
  "manage_welcome",
  "manage_registrations",
  "manage_people",
  "manage_community",
  "manage_groups",
];

/** Accesses that only make sense together with another one. */
export const implied: Partial<Record<AccessKey, AccessKey[]>> = {
  manage_events: ["see_all_events"],
  manage_attendance: ["see_all_events"],
  manage_payments: ["see_all_events"],
  manage_welcome: ["see_newcomers"],
};

/** Resources without which the access does nothing. */
export const accessModules: Partial<Record<AccessKey, ModuleKey[]>> = {
  see_all_events: ["events"],
  manage_events: ["events"],
  manage_attendance: ["events"],
  manage_payments: ["events", "payments"],
  manage_templates: ["events"],
  manage_welcome: ["welcome"],
  manage_registrations: ["registration"],
};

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

/** Turning on the first access makes the group managed, keeping whoever participates today. */
export function changeAccesses(
  all: GroupMap,
  id: GroupId,
  accesses: AccessKey[],
  everyone: string[],
): GroupMap {
  const group = all[id]!;
  const base =
    accesses.length && group.mode !== "managed"
      ? changeParticipation(
          all,
          id,
          { visibility: group.visibility, mode: "managed", sources: [] },
          everyone,
        )
      : all;
  return { ...base, [id]: { ...base[id]!, accesses } };
}
