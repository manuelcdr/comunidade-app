import { stayOf } from "@/domain/stays";
import type { Words } from "@/domain/terms";
import { countText } from "@/domain/text";
import type { CommunityEvent, GroupMap, GroupState, Stay } from "@/domain/types";

export const unitNames = {
  weeks: { one: "semana", many: "semanas" },
  months: { one: "mês", many: "meses" },
};

/** "até participar de 1 encontro", "por 2 meses": completes "A pessoa fica…". */
export const stayText = (stay: Stay, w: Words) =>
  stay.unit === "events"
    ? `até participar de ${countText(stay.count, w.one, w.many)}`
    : `por ${countText(stay.count, unitNames[stay.unit].one, unitNames[stay.unit].many)}`;

/** "Cada pessoa fica até participar de 1 encontro e depois vai para Visitantes." */
export function stayRule({ stay }: GroupState, groups: GroupMap, w: Words): string | null {
  if (!stay) return null;
  const next = stay.next && groups[stay.next];
  return `Cada pessoa fica ${stayText(stay, w)}${next ? ` e depois vai para ${next.name}` : ""}.`;
}

/** How long someone still has in the group; null for who stays. */
export function stayLeft(
  group: GroupState,
  person: string,
  events: CommunityEvent[],
  w: Words,
  now: Date,
): string | null {
  const at = stayOf(group, person, events, now);
  if (!at || !group.stay) return null;
  if (at.until) return `Fica até ${at.until.split("-").reverse().slice(0, 2).join("/")}`;
  if (at.taken === undefined) return null;
  const left = group.stay.count - at.taken;
  return `${left === 1 ? "Falta" : "Faltam"} ${countText(left, w.one, w.many)}`;
}
