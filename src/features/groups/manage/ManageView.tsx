import { useState } from "react";
import type { GroupPermissions } from "@/domain/permissions";
import { COMMUNITY } from "@/domain/types";
import { Tabs } from "@/components/Tabs";
import { AccessesForm } from "@/features/groups/manage/AccessesForm";
import { ControlsForm } from "@/features/groups/manage/ControlsForm";
import { InfoForm } from "@/features/groups/manage/InfoForm";
import type { ManageTabProps } from "@/features/groups/manage/ManageForm";
import { ParticipationForm } from "@/features/groups/manage/ParticipationForm";
import { useWords } from "@/store/hooks";

type ManageTab = "info" | "participation" | "controls" | "accesses";

/** "Gerenciar grupo": only the tabs this person may use. */
export function ManageView({
  group,
  perms,
  setDirty,
  guard,
  onSuggestTeam,
}: ManageTabProps & {
  perms: GroupPermissions;
  guard: (next: () => void) => void;
  onSuggestTeam: () => void;
}) {
  const w = useWords();
  const tabs = (
    [
      ["info", "Perfil", perms.editProfile],
      ["participation", "Participação", perms.editParticipation],
      // The defaults of the whole community live in "Configurar a comunidade".
      ["controls", w.Many, perms.editControls && group.id !== COMMUNITY],
      ["accesses", "Acessos", perms.manageAccesses],
    ] as [ManageTab, string, boolean][]
  )
    .filter((t) => t[2])
    .map(([key, label]) => [key, label] as [ManageTab, string]);
  const [tab, setTab] = useState<ManageTab>(tabs[0]?.[0] ?? "info");
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Tabs tabs={tabs} value={tab} onChange={(t) => guard(() => setTab(t))} />
      {tab === "info" && (
        <InfoForm group={group} setDirty={setDirty} canArchive={perms.manageAccesses} />
      )}
      {tab === "participation" && <ParticipationForm group={group} setDirty={setDirty} />}
      {tab === "controls" && <ControlsForm group={group} setDirty={setDirty} />}
      {tab === "accesses" && (
        <AccessesForm group={group} setDirty={setDirty} onSuggestTeam={onSuggestTeam} />
      )}
    </div>
  );
}
