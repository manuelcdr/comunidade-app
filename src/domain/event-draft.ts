/** Rules of the form to create and edit events and templates. */
import { digits } from "@/domain/people";
import { readTiers, type TierDraft } from "@/domain/tier-draft";
import { COMMUNITY, type CommunityEvent, type GroupId } from "@/domain/types";

/** What is being typed. Prices and guidance stay as text until saving. */
export interface EventDraft {
  event: CommunityEvent;
  /** One item per line. */
  guidance: string;
  tiers: TierDraft[];
}

export type EventFormTab = "encontro" | "participacao" | "orientacoes";

/** Finished event, or the message explaining what is missing and where. */
export function readEventDraft(
  { event, guidance, tiers }: EventDraft,
  isTemplate: boolean,
): { event: CommunityEvent } | { error: string; where: EventFormTab } {
  if (!event.title.trim()) return { error: "Informe o título.", where: "encontro" };
  if (!isTemplate && event.deadline && event.deadline > event.date)
    return {
      error: "O prazo para confirmar precisa ser antes do início.",
      where: "participacao",
    };
  let { contribution } = event;
  if (contribution.kind === "valor") {
    const result = readTiers(tiers);
    if ("error" in result) return { error: result.error, where: "participacao" };
    contribution = { kind: "valor", tiers: result.tiers };
  }
  if (event.contacts.some((c) => !c.name.trim() || !digits(c.phone)))
    return {
      error: "Preencha o nome e o telefone dos contatos ou remova os contatos incompletos.",
      where: "orientacoes",
    };
  return {
    event: {
      ...event,
      contribution,
      title: event.title.trim(),
      location: event.location.trim(),
      guidance: guidance
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    },
  };
}

/**
 * Touching a group: the whole community excludes the others, and an event always keeps someone
 * invited. Null when nothing may change.
 */
export function toggleAudience(
  current: GroupId[],
  id: GroupId,
  allowed: GroupId[],
): GroupId[] | null {
  if (id === COMMUNITY) return [COMMUNITY];
  const groups = current.filter((g) => g !== COMMUNITY);
  const next = groups.includes(id) ? groups.filter((g) => g !== id) : [...groups, id];
  if (next.length) return next;
  return allowed.includes(COMMUNITY) ? [COMMUNITY] : null;
}
