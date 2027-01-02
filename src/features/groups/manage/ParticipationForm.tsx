import { useState } from "react";
import { toast } from "sonner";
import {
  changeParticipation,
  participationImpact,
  participationOf,
  type Participation,
} from "@/domain/groups";
import { everyoneOf, nameOf } from "@/domain/people";
import { leavingAtOnce } from "@/domain/stays";
import { listText, sameItems } from "@/domain/text";
import { Confirm } from "@/components/Confirm";
import { modeHelp, participationIsValid } from "@/features/groups/group-form";
import { ManageForm, type ManageTabProps } from "@/features/groups/manage/ManageForm";
import { ParticipationFields } from "@/features/groups/ParticipationFields";
import { groupActions } from "@/store/actions/groups";
import { useApp, useWords } from "@/store/hooks";

/** Who finds the group, how people join and until when. Saving first tells who enters and leaves. */
export function ParticipationForm({ group, setDirty }: ManageTabProps) {
  const { groups, people, settings, events, now } = useApp();
  const w = useWords();
  const everyone = everyoneOf(people);
  const initial = participationOf(group);
  const [d, setD] = useState<Participation>(initial);
  const [confirm, setConfirm] = useState(false);
  const entrance =
    d.visibility !== initial.visibility ||
    d.mode !== initial.mode ||
    !sameItems(d.sources, initial.sources);
  const changed =
    entrance ||
    JSON.stringify([d.stay, d.apart, d.hidesMembers]) !==
      JSON.stringify([initial.stay, initial.apart, initial.hidesMembers]);
  const impact = participationImpact(groups, group.id, d, everyone, now);
  const over = leavingAtOnce(
    changeParticipation(groups, group.id, d, everyone, now),
    group.id,
    { events },
    now,
  );
  const next = d.stay?.next ? groups[d.stay.next] : undefined;
  const names = (ids: string[]) => listText(ids.map((id) => nameOf(people, id)));
  const save = () => {
    groupActions.saveParticipation(group.id, d);
    setConfirm(false);
    toast("Alterações salvas");
  };
  return (
    <>
      <ManageForm
        changed={changed}
        valid={participationIsValid(d)}
        setDirty={setDirty}
        // How long people stay is only a rule for later, unless someone already passed it.
        onSave={() => (entrance || over.length ? setConfirm(true) : save())}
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
        onConfirm={save}
        body={
          <>
            {entrance && (
              <p>
                {modeHelp[d.mode]}{" "}
                {d.visibility === "private"
                  ? "O grupo ficará visível só para quem participa ou administra."
                  : "O grupo poderá ser encontrado pela comunidade."}
              </p>
            )}
            {over.length > 0 && (
              <p className="font-semibold text-foreground">
                Já completaram o prazo e saem agora: {names(over)}.
                {next && ` Vão para ${next.name}.`}
              </p>
            )}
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
            {entrance && settings.modules.events && (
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
