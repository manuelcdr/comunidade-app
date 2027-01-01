import { useState } from "react";
import { ShieldCheck, Users } from "lucide-react";
import { everyoneOf } from "@/domain/people";
import { permissionsFor } from "@/domain/permissions";
import { COMMUNITY } from "@/domain/types";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { GeneralAdminSheet } from "@/features/community/GeneralAdminSheet";
import { CommunitySettingsSheet } from "@/features/community/settings/CommunitySettingsSheet";
import { ProfileHeader, ProfileLayout, ProfileLink } from "@/features/groups/ProfileParts";
import { ResponsibleList } from "@/features/groups/ResponsibleList";
import { WhatsappGroupButton } from "@/features/groups/WhatsappGroupButton";
import { PeopleSheet } from "@/features/people/PeopleSheet";
import { useApp, useRules } from "@/store/hooks";

/**
 * "Toda a comunidade": who to talk to and, for whoever may, everything that is configured about the
 * community. It looks like the profile of a group, with the gear in the same place.
 */
export function CommunitySheet({ onClose }: { onClose: () => void }) {
  const { groups, people } = useApp();
  const ctx = useRules();
  const [inner, setInner] = useState<"settings" | "people" | "admins" | null>(null);
  const group = groups[COMMUNITY]!;
  const perms = permissionsFor(ctx, COMMUNITY);
  const back = () => setInner(null);
  return (
    <>
      <Drawer open onOpenChange={(open) => !open && !inner && onClose()} autoFocus={false}>
        <DrawerContent className="mx-auto max-h-[94dvh] max-w-xl">
          <ProfileLayout
            manageLabel="Configurar a comunidade"
            onManage={ctx.mine.has("manage_community") ? () => setInner("settings") : undefined}
            footer={group.whatsapp && <WhatsappGroupButton href={group.whatsapp} />}
          >
            <ProfileHeader group={group} />
            <div className="mt-5 empty:hidden">
              <ResponsibleList title="Responsáveis" ids={group.responsibles} />
            </div>
            {perms.viewParticipants && (
              <ProfileLink icon={Users} onClick={() => setInner("people")}>
                Pessoas · {everyoneOf(people).length}
              </ProfileLink>
            )}
            {perms.assignAdmins && (
              <ProfileLink icon={ShieldCheck} onClick={() => setInner("admins")}>
                Administração geral · {group.admins.length}
              </ProfileLink>
            )}
          </ProfileLayout>
        </DrawerContent>
      </Drawer>
      {inner === "settings" && <CommunitySettingsSheet onClose={back} />}
      {inner === "people" && <PeopleSheet onClose={back} />}
      {inner === "admins" && <GeneralAdminSheet onClose={back} />}
    </>
  );
}
