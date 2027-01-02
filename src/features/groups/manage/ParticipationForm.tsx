import { useState } from "react";
import { toast } from "sonner";
import { participationImpact, type Participation } from "@/domain/groups";
import { everyoneOf, nameOf } from "@/domain/people";
import { listText, sameItems } from "@/domain/text";
import { Confirm } from "@/components/Confirm";
import { modeHelp, participationIsValid } from "@/features/groups/group-form";
import { ManageForm, type ManageTabProps } from "@/features/groups/manage/ManageForm";
import { ParticipationFields } from "@/features/groups/ParticipationFields";
import { groupActions } from "@/store/actions/groups";
import { useApp, useWords } from "@/store/hooks";

/** Who finds the group and how people join. Saving first tells who enters and who leaves. */
export function ParticipationForm({ group, setDirty }: ManageTabProps) {
  const { groups, people, settings } = useApp();
  const { events } = settings.modules;
  const w = useWords();
  const everyone = everyoneOf(people);
  const initial: Participation = {
    visibility: group.visibility,
    mode: group.mode,
    sources: group.sources,
  };
  const [d, setD] = useState<Participation>(initial);
  const [confirm, setConfirm] = useState(false);
  const changed =
    d.visibility !== initial.visibility ||
    d.mode !== initial.mode ||
    !sameItems(d.sources, initial.sources);
  const impact = participationImpact(groups, group.id, d, everyone);
  const names = (ids: string[]) => listText(ids.map((id) => nameOf(people, id)));
  return (
    <>
      <ManageForm
        changed={changed}
        valid={participationIsValid(d)}
        setDirty={setDirty}
        onSave={() => setConfirm(true)}
      >
        <ParticipationFields
          id={group.id}
          groups={groups}
          value={d}
          powered={group.accesses.length > 0}
          onChange={setD}
        />
      </ManageForm>
      <Confirm
        open={confirm}
        title="Mudar a participação?"
        action="Mudar"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          groupActions.saveParticipation(group.id, d);
          setConfirm(false);
          toast("Alterações salvas");
        }}
        body={
          <>
            <p>
              {modeHelp[d.mode]}{" "}
              {d.visibility === "private"
                ? "O grupo ficará visível só para quem participa ou administra."
                : "O grupo poderá ser encontrado pela comunidade."}
            </p>
            {impact.joining.length > 0 && <p>Passam a participar: {names(impact.joining)}.</p>}
            {impact.leaving.length > 0 && (
              <p className="font-semibold text-foreground">
                Deixam de participar: {names(impact.leaving)}.
              </p>
            )}
            {impact.losingRoles.length > 0 && (
              <p className="font-semibold text-destructive">
                Deixam de ser responsáveis: {names(impact.losingRoles)}.
              </p>
            )}
            {events && (
              <p>
                Quem já confirmou presença em {w.um} {w.one} continua confirmado.
              </p>
            )}
          </>
        }
      />
    </>
  );
}
