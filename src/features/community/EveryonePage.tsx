import { ShieldCheck, Users } from "lucide-react";
import { everyoneOf } from "@/domain/people";
import { permissionsFor } from "@/domain/permissions";
import { COMMUNITY } from "@/domain/types";
import { SheetFooter } from "@/components/SheetFooter";
import { ManageLink, ProfileHeader, ProfileLink } from "@/features/groups/ProfileParts";
import { ResponsibleList } from "@/features/groups/ResponsibleList";
import { WhatsappGroupButton } from "@/features/groups/WhatsappGroupButton";
import { InnerPage, PageGate } from "@/features/shell/InnerPage";
import { useApp, useRules } from "@/store/hooks";

/**
 * "Toda a comunidade": who to talk to and, for whoever may, everything that is configured about the
 * community. It looks like the page of a group, with the gear in the same place.
 */
export function EveryonePage() {
  return (
    <PageGate parent="/comunidade" title="Toda a comunidade" allowed>
      <Everyone />
    </PageGate>
  );
}

function Everyone() {
  const { groups, people } = useApp();
  const ctx = useRules();
  const group = groups[COMMUNITY]!;
  const perms = permissionsFor(ctx, COMMUNITY);
  return (
    <InnerPage
      parent="/comunidade"
      eyebrow="Comunidade"
      action={
        ctx.mine.has("manage_community") && (
          <ManageLink label="Configurar a comunidade" to="/comunidade/configurar" />
        )
      }
    >
      <div className="flex-1 px-5 pb-8 pt-5">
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
      </div>
      {group.whatsapp && (
        <SheetFooter>
          <WhatsappGroupButton href={group.whatsapp} />
        </SheetFooter>
      )}
    </InnerPage>
  );
}
