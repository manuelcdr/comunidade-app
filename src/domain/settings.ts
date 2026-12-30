import { readLinks } from "@/domain/links";
import type { CommunitySettings } from "@/domain/types";

/** Finished settings, or the message explaining what is missing and where. */
export function readSettings(
  draft: CommunitySettings,
): { settings: CommunitySettings } | { error: string; where: "identity" | "links" } {
  const name = draft.name.trim();
  if (!name) return { error: "Escreva o nome da comunidade.", where: "identity" };
  const result = readLinks(draft.links);
  if ("error" in result) return { error: result.error, where: "links" };
  return { settings: { ...draft, name, tagline: draft.tagline.trim(), links: result.links } };
}
