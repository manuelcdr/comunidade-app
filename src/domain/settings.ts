import { isValidWhatsappLink } from "@/domain/groups";
import { readLinks } from "@/domain/links";
import { newcomerTerms, readTerm, terms } from "@/domain/terms";
import type { CommunitySettings, GroupState } from "@/domain/types";

/** Who to talk to, while it is being typed. It is kept in the group that gathers everyone. */
export interface CommunityAbout {
  description: string;
  whatsapp: string;
  responsibles: string[];
}

export const toAbout = (group: GroupState): CommunityAbout => ({
  description: group.description,
  whatsapp: group.whatsapp ?? "",
  responsibles: group.responsibles,
});

type Finished = {
  settings: CommunitySettings;
  about: Pick<GroupState, "description" | "whatsapp" | "responsibles">;
};

/** Finished settings, or the message explaining what is missing and where. */
export function readSettings(
  draft: CommunitySettings,
  about: CommunityAbout,
): Finished | { error: string; where: "identity" | "contact" } {
  const name = draft.name.trim();
  if (!name) return { error: "Escreva o nome da comunidade.", where: "identity" };
  const term = readTerm(draft.term, terms);
  const newcomerTerm = readTerm(draft.newcomerTerm, newcomerTerms);
  if (!term || !newcomerTerm)
    return { error: "Escreva o nome que escolheu em “Outro”.", where: "identity" };
  const whatsapp = about.whatsapp.trim();
  if (whatsapp && !isValidWhatsappLink(whatsapp))
    return {
      error: "Use um link de convite do WhatsApp, como https://chat.whatsapp.com/…",
      where: "contact",
    };
  const result = readLinks(draft.links);
  if ("error" in result) return { error: result.error, where: "contact" };
  const tagline = draft.tagline.trim();
  return {
    settings: { ...draft, name, tagline, term, newcomerTerm, links: result.links },
    about: {
      description: about.description.trim(),
      whatsapp: whatsapp || undefined,
      responsibles: about.responsibles,
    },
  };
}
