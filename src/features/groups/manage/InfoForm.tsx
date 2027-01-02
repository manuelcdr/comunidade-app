import { useState } from "react";
import { Archive } from "lucide-react";
import { toast } from "sonner";
import { dependents } from "@/domain/groups";
import { listText } from "@/domain/text";
import { Confirm } from "@/components/Confirm";
import { Button } from "@/components/ui/button";
import { infoIsValid, readGroupInfo, toGroupInfo } from "@/features/groups/group-form";
import { GroupInfoFields } from "@/features/groups/GroupInfoFields";
import { ManageForm, type ManageTabProps } from "@/features/groups/manage/ManageForm";
import { groupActions } from "@/store/actions/groups";
import { useApp, useWords } from "@/store/hooks";

/** Profile of the group, and the way of taking it out of use. */
export function InfoForm({
  group,
  setDirty,
  canArchive,
}: ManageTabProps & { canArchive: boolean }) {
  const { groups, settings } = useApp();
  const { events } = settings.modules;
  const w = useWords();
  const initial = toGroupInfo(group);
  const [d, setD] = useState(initial);
  const [archiving, setArchiving] = useState(false);
  const changed = JSON.stringify(d) !== JSON.stringify(initial);
  const fed = dependents(groups, group.id);
  return (
    <>
      <ManageForm
        changed={changed}
        valid={infoIsValid(d)}
        setDirty={setDirty}
        onSave={() => {
          groupActions.saveProfile(group.id, readGroupInfo(d));
          toast("Alterações salvas");
        }}
      >
        <GroupInfoFields value={d} onChange={setD} />
        {canArchive && (
          <Button
            type="button"
            variant="ghost"
            className="h-11 rounded-xl px-2 text-destructive hover:text-destructive"
            onClick={() => setArchiving(true)}
          >
            <Archive aria-hidden className="h-4 w-4" />
            Arquivar grupo
          </Button>
        )}
      </ManageForm>
      <Confirm
        open={archiving}
        title={`Arquivar ${group.name}?`}
        action="Arquivar"
        danger
        onCancel={() => setArchiving(false)}
        body={
          <>
            <p>
              {events
                ? `O grupo sai das listas, não recebe nov${w.o}s ${w.many} e deixa de dar acessos. ${w.O}s ${w.many} já marcad${w.o}s continuam.`
                : "O grupo sai das listas e deixa de dar acessos."}{" "}
              Dá para reativar depois.
            </p>
            {fed.length > 0 && (
              <p className="font-semibold text-foreground">
                {listText(fed.map((g) => g.name))}{" "}
                {fed.length === 1 ? "continua recebendo" : "continuam recebendo"} os participantes
                daqui.
              </p>
            )}
          </>
        }
        onConfirm={() => {
          groupActions.archive(group.id);
          setArchiving(false);
          toast("Grupo arquivado");
        }}
      />
    </>
  );
}
