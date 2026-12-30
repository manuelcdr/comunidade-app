/** What the forms to create and to manage a group have in common. */
import { isValidWhatsappLink, type Participation } from "@/domain/groups";
import type { ColorKey, GroupState, ParticipationMode, SymbolValue } from "@/domain/types";

/** Profile of the group while it is being typed. */
export interface GroupInfo {
  name: string;
  description: string;
  icon: SymbolValue;
  color: ColorKey;
  whatsapp: string;
}

export const toGroupInfo = (group: GroupState): GroupInfo => ({
  name: group.name,
  description: group.description,
  icon: group.icon,
  color: group.color,
  whatsapp: group.whatsapp ?? "",
});

export const infoIsValid = (d: GroupInfo) =>
  Boolean(d.name.trim()) && (!d.whatsapp.trim() || isValidWhatsappLink(d.whatsapp));

/** The same profile, ready to be saved. */
export const readGroupInfo = (d: GroupInfo) => ({
  name: d.name.trim(),
  description: d.description.trim(),
  icon: d.icon,
  color: d.color,
  whatsapp: d.whatsapp.trim() || undefined,
});

export const participationIsValid = (d: Participation) =>
  d.mode !== "groups" || d.sources.length > 0;

export const modeLabels: Record<ParticipationMode, string> = {
  open: "Aberta",
  managed: "Gerenciada",
  all: "Toda a comunidade",
  groups: "Participantes de outros grupos",
};
export const modeHelp: Record<ParticipationMode, string> = {
  open: "A pessoa pode entrar e sair.",
  managed: "Alguém autorizado inclui; o participante pode sair.",
  all: "Todas as pessoas da comunidade participam automaticamente.",
  groups: "Participam automaticamente as pessoas dos grupos escolhidos.",
};
