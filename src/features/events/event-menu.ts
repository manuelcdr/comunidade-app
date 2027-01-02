import { Ban, BookmarkPlus, Copy, Pencil, RotateCcw, Trash2, UserCheck } from "lucide-react";
import { canDelete, isPast } from "@/domain/events";
import { eventPermissions, managesTemplates, type RuleContext } from "@/domain/permissions";
import type { Words } from "@/domain/terms";
import type { CommunityEvent } from "@/domain/types";
import type { AdminMenuItems } from "@/components/AdminMenu";

export type EventCommand =
  "edit" | "presence" | "copy" | "template" | "reactivate" | "cancel" | "delete";

/** What this person may do with an event, in the gear of the card. */
export function eventMenu(
  event: CommunityEvent,
  ctx: RuleContext,
  w: Words,
  run: (command: EventCommand) => void,
): AdminMenuItems {
  const { canEdit, manages } = eventPermissions(event, ctx);
  const canceled = event.status === "canceled";
  const upcoming = !isPast(event, ctx.now);
  return [
    canEdit && { label: `Editar ${w.one}`, icon: Pencil, onSelect: () => run("edit") },
    manages &&
      !canceled && {
        label: "Gerenciar presença",
        icon: UserCheck,
        onSelect: () => run("presence"),
      },
    canEdit && { label: `Copiar ${w.one}`, icon: Copy, onSelect: () => run("copy") },
    canEdit &&
      managesTemplates(ctx) && {
        label: "Salvar como modelo",
        icon: BookmarkPlus,
        onSelect: () => run("template"),
      },
    canEdit &&
      upcoming &&
      canceled && {
        label: `Reativar ${w.one}`,
        icon: RotateCcw,
        onSelect: () => run("reactivate"),
      },
    canEdit &&
      upcoming &&
      !canceled && {
        label: `Cancelar ${w.one}`,
        icon: Ban,
        danger: true,
        onSelect: () => run("cancel"),
      },
    canEdit &&
      canDelete(event) && {
        label: `Excluir ${w.one}`,
        icon: Trash2,
        danger: true,
        onSelect: () => run("delete"),
      },
  ];
}
