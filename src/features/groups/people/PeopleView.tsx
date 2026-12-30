import { useState } from "react";
import type { GroupPermissions } from "@/domain/permissions";
import type { GroupState } from "@/domain/types";
import { Tabs } from "@/components/Tabs";
import { ParticipantsTab } from "@/features/groups/people/ParticipantsTab";
import { RoleTab, type Role } from "@/features/groups/people/RoleTab";

type PeopleTab = "participants" | Role;

export interface PeopleTabProps {
  group: GroupState;
  perms: GroupPermissions;
  /** The people picker brings its own title, so the one of the sheet gives way. */
  onPicking: (open: boolean) => void;
}

/** "Pessoas" of a group: who participates, who administers and who to talk to. */
export function PeopleView({
  setDirty,
  guard,
  picking,
  ...props
}: PeopleTabProps & {
  picking: boolean;
  setDirty: (dirty: boolean) => void;
  /** Asks before losing what was not saved. */
  guard: (next: () => void) => void;
}) {
  const { group, perms } = props;
  const all: [PeopleTab, string, boolean][] = [
    ["participants", "Participantes", perms.viewParticipants],
    ["admins", "Administradores", perms.viewAdmins],
    ["responsibles", "Responsáveis", perms.viewResponsibles],
  ];
  const tabs = all
    .filter(([, , allowed]) => allowed)
    .map(([key, label]): [PeopleTab, string] => [key, label]);
  const [tab, setTab] = useState<PeopleTab>(tabs[0]![0]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!picking && <Tabs tabs={tabs} value={tab} onChange={(t) => guard(() => setTab(t))} />}
      {tab === "participants" ? (
        <ParticipantsTab {...props} />
      ) : (
        <RoleTab key={`${group.id}-${tab}`} role={tab} setDirty={setDirty} {...props} />
      )}
    </div>
  );
}
