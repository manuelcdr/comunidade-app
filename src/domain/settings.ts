import { isValidWhatsappLink } from "@/domain/groups";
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

/** What is set up in "Configurar a comunidade". Each resource has its own settings, in itself. */
type Own = Pick<CommunitySettings, "name" | "tagline" | "symbol" | "theme" | "modules" | "menu">;

type Finished = {
  settings: Own;
  about: Pick<GroupState, "description" | "whatsapp" | "responsibles">;
};

/** Finished settings, or the message explaining what is missing and where. */
export function readSettings(
  { name: typed, tagline, symbol, theme, modules, menu }: Own,
  about: CommunityAbout,
): Finished | { error: string; where: "identidade" | "contato" } {
  const name = typed.trim();
  if (!name) return { error: "Escreva o nome da comunidade.", where: "identidade" };
  const whatsapp = about.whatsapp.trim();
  if (whatsapp && !isValidWhatsappLink(whatsapp))
    return {
      error: "Use um link de convite do WhatsApp, como https://chat.whatsapp.com/…",
      where: "contato",
    };
  return {
    settings: { name, tagline: tagline.trim(), symbol, theme, modules, menu },
    about: {
      description: about.description.trim(),
      whatsapp: whatsapp || undefined,
      responsibles: about.responsibles,
    },
  };
}
