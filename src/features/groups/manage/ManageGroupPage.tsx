import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { permissionsFor, type GroupPermissions } from "@/domain/permissions";
import { COMMUNITY, type GroupId, type GroupState } from "@/domain/types";
import { Tabs } from "@/components/Tabs";
import { AccessesForm } from "@/features/groups/manage/AccessesForm";
import { ControlsForm } from "@/features/groups/manage/ControlsForm";
import { InfoForm } from "@/features/groups/manage/InfoForm";
import { ParticipationForm } from "@/features/groups/manage/ParticipationForm";
import { InnerPage, PageGate } from "@/features/shell/InnerPage";
import { useDiscardGuard } from "@/features/shell/use-discard-guard";
import { useApp, useRules, useWords } from "@/store/hooks";

type ManageTab = "info" | "participation" | "controls" | "accesses";

/** "Gerenciar grupo": only the tabs this person may use, each one with its own save. */
export function ManageGroupPage({ id, start }: { id: GroupId; start?: ManageTab }) {
  const group = useApp().groups[id];
  const ctx = useRules();
  const perms = group && permissionsFor(ctx, id);
  // The community is configured in its own page.
  const allowed = Boolean(perms?.canManage && id !== COMMUNITY);
  return (
    <PageGate parent={`/comunidade/grupos/${id}`} title="Gerenciar grupo" allowed={allowed}>
      {group && perms && <ManageGroup group={group} perms={perms} start={start} />}
    </PageGate>
  );
}

function ManageGroup({
  group,
  perms,
  start,
}: {
  group: GroupState;
  perms: GroupPermissions;
  start: ManageTab | undefined;
}) {
  const w = useWords();
  const { settings } = useApp();
  const navigate = useNavigate();
  const parent = `/comunidade/grupos/${group.id}`;
  const tabs = (
    [
      ["info", "Perfil", perms.editProfile],
      ["participation", "Participação", perms.editParticipation],
      ["controls", w.Many, perms.editControls && settings.modules.events],
      ["accesses", "Acessos", perms.manageAccesses],
    ] as [ManageTab, string, boolean][]
  )
    .filter((t) => t[2])
    .map(([key, label]) => [key, label] as [ManageTab, string]);
  const [tab, setTab] = useState<ManageTab>(
    tabs.find(([key]) => key === start)?.[0] ?? tabs[0]?.[0] ?? "info",
  );
  const [dirty, setDirty] = useState(false);
  const { guard, question } = useDiscardGuard(dirty);
  const props = { group, setDirty };
  return (
    <InnerPage
      parent={parent}
      eyebrow={group.name}
      title="Gerenciar grupo"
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
      {tab === "info" && <InfoForm {...props} canArchive={perms.manageAccesses} />}
      {tab === "participation" && <ParticipationForm {...props} />}
      {tab === "controls" && <ControlsForm {...props} />}
      {tab === "accesses" && (
        <AccessesForm
          {...props}
          onSuggestTeam={() =>
            void navigate({ to: "/comunidade/novo-grupo", search: { equipe: group.id } })
          }
        />
      )}
      {question}
    </InnerPage>
  );
}
