import { useState } from "react";
import { toast } from "sonner";
import { ControlsFields } from "@/features/events/ControlsFields";
import { ManageForm, type ManageTabProps } from "@/features/groups/manage/ManageForm";
import { groupActions } from "@/store/actions/groups";
import { useApp, useWords } from "@/store/hooks";

/** How the new events of this group begin. */
export function ControlsForm({ group, setDirty }: ManageTabProps) {
  const { settings } = useApp();
  const w = useWords();
  const [d, setD] = useState(group.controls);
  const changed = JSON.stringify(d) !== JSON.stringify(group.controls);
  return (
    <ManageForm
      changed={changed}
      setDirty={setDirty}
      onSave={() => {
        groupActions.saveControls(group.id, d);
        toast("Alterações salvas");
      }}
    >
      <p className="text-sm text-muted-foreground">
        Cada {w.novo} {w.one} deste grupo já começa assim, e pode ser mudad{w.o} na hora de criar.{" "}
        {w.O}s {w.many} que já existem não mudam.
      </p>
      <ControlsFields value={d} onChange={setD} modules={settings.modules} />
    </ManageForm>
  );
}
