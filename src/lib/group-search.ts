import type { GroupState } from "@/lib/group-rules";
import { seedGroups } from "@/lib/group-store";

export function normalizeGroupName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

/** Searches regular groups by name; "Toda a comunidade" is always presented separately. */
export function findGroups(
  query: string,
  list: GroupState[] = Object.values(seedGroups),
): GroupState[] {
  const term = normalizeGroupName(query);
  return list.filter(
    (group) => group.id !== "comunidade" && normalizeGroupName(group.name).includes(term),
  );
}
