import { useState } from "react";
import { permissionsFor, type GroupPermissions } from "@/domain/permissions";
import type { GroupId, GroupState } from "@/domain/types";
import { Tabs } from "@/components/Tabs";
import { ParticipantsTab } from "@/features/groups/people/ParticipantsTab";
import { RoleTab, type Role } from "@/features/groups/people/RoleTab";
import { InnerPage, PageGate } from "@/features/shell/InnerPage";
import { useDiscardGuard } from "@/features/shell/use-discard-guard";
import { useApp, useRules } from "@/store/hooks";

type PeopleTab = "participants" | Role;

export interface PeopleTabProps {
  group: GroupState;
  perms: GroupPermissions;
  /** The choice of people takes the whole page while it is open. */
  onPicking: (open: boolean) => void;
}

/** "Pessoas" of a group: who participates, who administers and who to talk to. */
export function GroupPeoplePage({ id }: { id: GroupId }) {
  const group = useApp().groups[id];
  const ctx = useRules();
  const perms = group && permissionsFor(ctx, id);
  const allowed = Boolean(perms?.canSee && (perms.viewParticipants || perms.viewAdmins));
  return (
    <PageGate parent={`/comunidade/grupos/${id}`} title="Pessoas" allowed={allowed}>
      {group && perms && <GroupPeople group={group} perms={perms} />}
    </PageGate>
  );
}

function GroupPeople({ group, perms }: { group: GroupState; perms: GroupPermissions }) {
  const all: [PeopleTab, string, boolean][] = [
    ["participants", "Participantes", perms.viewParticipants],
    ["admins", "Administradores", perms.viewAdmins],
    ["responsibles", "Responsáveis", perms.viewResponsibles],
  ];
  const tabs = all
    .filter(([, , allowed]) => allowed)
    .map(([key, label]): [PeopleTab, string] => [key, label]);
  const [chosen, setTab] = useState<PeopleTab>(tabs[0]![0]);
  // Whoever stops administering the group loses the tab that was open.
  const tab = tabs.some(([key]) => key === chosen) ? chosen : tabs[0]![0];
  const [dirty, setDirty] = useState(false);
  const [picking, setPicking] = useState(false);
  const { guard, question } = useDiscardGuard(dirty);
  const props = { group, perms, onPicking: setPicking };
  return (
    <InnerPage
      parent={`/comunidade/grupos/${group.id}`}
      eyebrow={group.name}
      title="Pessoas"
      replaced={picking}
      top={
        <Tabs
          tabs={tabs}
          value={tab}
          onChange={(next) =>
            guard(() => {
              setDirty(false);
              setTab(next);
              window.scrollTo(0, 0);
            })
          }
        />
      }
    >
      {tab === "participants" ? (
        <ParticipantsTab {...props} />
      ) : (
        <RoleTab key={tab} role={tab} setDirty={setDirty} {...props} />
      )}
      {question}
    </InnerPage>
  );
}
