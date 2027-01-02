import { toast } from "sonner";
import { alsoLeaves } from "@/domain/groups";
import { permissionsFor } from "@/domain/permissions";
import { listText } from "@/domain/text";
import type { GroupState } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { useAccessTexts } from "@/features/groups/access-texts";
import { groupActions } from "@/store/actions/groups";
import { useApp, useRules, useWords } from "@/store/hooks";

/** Question before leaving a group: everything that goes together. */
export function LeaveGroup({
  group,
  open,
  onClose,
}: {
  group: GroupState;
  open: boolean;
  onClose: () => void;
}) {
  const { groups, viewer } = useApp();
  const ctx = useRules();
  const w = useWords();
  const texts = useAccessTexts();
  // A group this person cannot see is not given away by the warning.
  const together = open
    ? alsoLeaves(groups, group.id, viewer, ctx.everyone).filter(
        (g) => permissionsFor(ctx, g.id).canSee,
      )
    : [];
  return (
    <Confirm
      open={open}
      title={`Sair de ${group.name}?`}
      danger
      action="Sair do grupo"
      onCancel={onClose}
      body={
        <>
          {ctx.modules.events && (
            <p>
              {w.O}s {w.many} deste grupo saem da sua agenda, menos {w.o}s que você já confirmou.
            </p>
          )}
          {together.length > 0 && (
            <p className="font-semibold text-foreground">
              Você também sai de {listText(together.map((g) => g.name))}, que{" "}
              {together.length === 1 ? "recebe" : "recebem"} automaticamente as pessoas daqui.
            </p>
          )}
          {group.responsibles.includes(viewer) && (
            <p className="font-semibold text-foreground">
              Você também deixa de ser responsável pelo grupo.
            </p>
          )}
          {group.admins.includes(viewer) && <p>Você continua administrando o grupo no app.</p>}
          {group.accesses.length > 0 && (
            <p className="font-semibold text-foreground">
              Você deixa de poder {listText(group.accesses.map((key) => texts[key].verb))}.
            </p>
          )}
        </>
      }
      onConfirm={() => {
        onClose();
        groupActions.leave(group.id);
        toast(`Você saiu de ${group.name}`);
      }}
    />
  );
}
