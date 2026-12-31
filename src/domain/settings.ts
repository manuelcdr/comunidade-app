import { readLinks } from "@/domain/links";
import { newcomerTerms, readTerm, terms } from "@/domain/terms";
import type { CommunitySettings } from "@/domain/types";

/** Finished settings, or the message explaining what is missing and where. */
export function readSettings(
  draft: CommunitySettings,
): { settings: CommunitySettings } | { error: string; where: "identity" | "links" } {
  const name = draft.name.trim();
  if (!name) return { error: "Escreva o nome da comunidade.", where: "identity" };
  const term = readTerm(draft.term, terms);
  const newcomerTerm = readTerm(draft.newcomerTerm, newcomerTerms);
  if (!term || !newcomerTerm)
    return { error: "Escreva o nome que escolheu em “Outro”.", where: "identity" };
  const result = readLinks(draft.links);
  if ("error" in result) return { error: result.error, where: "links" };
  const tagline = draft.tagline.trim();
  return { settings: { ...draft, name, tagline, term, newcomerTerm, links: result.links } };
}
