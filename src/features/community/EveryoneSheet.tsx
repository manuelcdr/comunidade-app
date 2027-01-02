import { ShieldCheck, Users } from "lucide-react";
import { everyoneOf } from "@/domain/people";
import { permissionsFor } from "@/domain/permissions";
import { COMMUNITY } from "@/domain/types";
import { SheetFooter } from "@/components/SheetFooter";
import { ManageLink, ProfileHeader, ProfileLink } from "@/features/groups/ProfileParts";
import { ResponsibleList } from "@/features/groups/ResponsibleList";
import { WhatsappGroupButton } from "@/features/groups/WhatsappGroupButton";
import { PlaceSheet } from "@/features/shell/PlaceSheet";
import { useApp, useRules } from "@/store/hooks";

/**
 * "Toda a comunidade": who to talk to and, for whoever may, everything that is configured about the
 * community. It looks like the sheet of a group, with the gear in the same place.
 */
export function EveryoneSheet({ open }: { open: boolean }) {
  const { groups, people } = useApp();
  const ctx = useRules();
  const group = groups[COMMUNITY]!;
  const perms = permissionsFor(ctx, COMMUNITY);
  return (
    <PlaceSheet
      open={open}
      action={
        ctx.mine.has("manage_community") && (
          <ManageLink label="Configurar a comunidade" to="/comunidade/configurar" />
        )
      }
      footer={
        group.whatsapp && (
          <SheetFooter>
            <WhatsappGroupButton href={group.whatsapp} />
          </SheetFooter>
        )
      }
    >
      <ProfileHeader group={group} />
      <div className="mt-5 empty:hidden">
        <ResponsibleList title="Responsáveis" ids={group.responsibles} />
      </div>
      {perms.viewParticipants && (
        <ProfileLink icon={Users} to="/comunidade/pessoas">
          Pessoas · {everyoneOf(people).length}
        </ProfileLink>
      )}
      {perms.assignAdmins && (
        <ProfileLink icon={ShieldCheck} to="/comunidade/administracao">
          Administração geral · {group.admins.length}
        </ProfileLink>
      )}
    </PlaceSheet>
  );
}
