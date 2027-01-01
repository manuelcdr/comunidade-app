import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { alsoLeaves } from "@/domain/groups";
import { permissionsFor } from "@/domain/permissions";
import { listText } from "@/domain/text";
import type { GroupId, GroupState } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useAccessTexts } from "@/features/groups/access-texts";
import { GroupIcon } from "@/features/groups/GroupIcon";
import { GroupProfile } from "@/features/groups/GroupProfile";
import { ManageView } from "@/features/groups/manage/ManageView";
import { NewGroupSheet } from "@/features/groups/NewGroupSheet";
import { PeopleView } from "@/features/groups/people/PeopleView";
import { groupActions } from "@/store/actions/groups";
import { useApp, useRules, useWords } from "@/store/hooks";

type View = "profile" | "people" | "manage";

/** Group profile and its inner people/management views inside one bottom sheet. */
export function GroupSheet({
  groupId,
  onClose,
  onOpenGroup,
}: {
  groupId: GroupId | null;
  onClose: () => void;
  /** Opens another group in place of this one (a team just created). */
  onOpenGroup?: (id: GroupId) => void;
}) {
  const { groups, viewer } = useApp();
  const ctx = useRules();
  const w = useWords();
  const texts = useAccessTexts();
  const [view, setView] = useState<View>("profile");
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [team, setTeam] = useState<GroupState | null>(null);
  /** The people picker brings its own title and back button. */
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    if (groupId) {
      setView("profile");
      setDirty(false);
      setPicking(false);
    }
  }, [groupId]);

  const guard = (next: () => void) => {
    if (dirty) setPending(() => next);
    else next();
  };
  const group = groupId ? (groups[groupId] ?? null) : null;
  const perms = group ? permissionsFor(ctx, group.id) : null;
  const together =
    group && leaving
      ? alsoLeaves(groups, group.id, viewer, ctx.everyone).filter(
          (g) => permissionsFor(ctx, g.id).canSee,
        )
      : [];
  const canManage = Boolean(
    perms &&
    group &&
    (perms.editProfile || perms.editParticipation || perms.manageAccesses) &&
    !group.archived,
  );
  // The viewer may lose the right to manage while the sheet is open.
  const current: View = view === "manage" && !canManage ? "profile" : view;

  return (
    <>
      <Drawer
        open={group !== null}
        onOpenChange={(o) => {
          if (!o && !team) guard(onClose);
        }}
        autoFocus={false}
      >
        <DrawerContent
          className={`mx-auto max-w-xl ${current === "profile" ? "max-h-[94dvh]" : "h-[94dvh] max-h-[94dvh]"}`}
        >
          {group && perms && (
            <>
              {current === "profile" && (
                <GroupProfile
                  group={group}
                  perms={perms}
                  canManage={canManage}
                  onPeople={() => setView("people")}
                  onManage={() => setView("manage")}
                  onLeave={() => setLeaving(true)}
                />
              )}
              {current !== "profile" && (
                <>
                  {picking ? (
                    <>
                      <DrawerTitle className="sr-only">Escolher pessoas</DrawerTitle>
                      <DrawerDescription className="sr-only">
                        Pessoas de {group.name}
                      </DrawerDescription>
                    </>
                  ) : (
                    <div className="flex shrink-0 items-center gap-2 px-3 pb-3 pt-1 typing:hidden">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-11 w-11 shrink-0"
                        aria-label="Voltar ao perfil do grupo"
                        onClick={() =>
                          guard(() => {
                            setDirty(false);
                            setView("profile");
                          })
                        }
                      >
                        <ArrowLeft className="h-5 w-5" />
                      </Button>
                      <GroupIcon
                        group={group}
                        shield={perms.seeAccesses && group.accesses.length > 0}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">
                          {group.name}
                        </p>
                        <DrawerTitle className="font-display text-xl font-semibold leading-tight">
                          {current === "people" ? "Pessoas" : "Gerenciar grupo"}
                        </DrawerTitle>
                      </div>
                      <DrawerDescription className="sr-only">
                        {current === "people"
                          ? `Pessoas de ${group.name}`
                          : `Gerenciamento de ${group.name}`}
                      </DrawerDescription>
                    </div>
                  )}
                  {current === "people" ? (
                    <PeopleView
                      group={group}
                      perms={perms}
                      setDirty={setDirty}
                      guard={guard}
                      picking={picking}
                      onPicking={setPicking}
                    />
                  ) : (
                    <ManageView
                      key={group.id}
                      group={group}
                      perms={perms}
                      setDirty={setDirty}
                      guard={guard}
                      onSuggestTeam={() => guard(() => setTeam(group))}
                    />
                  )}
                </>
              )}
            </>
          )}
        </DrawerContent>
      </Drawer>
      {team && (
        <NewGroupSheet
          start={{ name: `Equipe de ${team.name}`, visibility: "private", mode: "managed" }}
          onClose={() => setTeam(null)}
          onCreated={(id) => {
            setTeam(null);
            onOpenGroup?.(id);
          }}
        />
      )}
      <Confirm
        open={pending !== null}
        title="Descartar alterações?"
        body="As alterações que ainda não foram salvas serão perdidas."
        action="Descartar"
        keep="Continuar editando"
        danger
        onCancel={() => setPending(null)}
        onConfirm={() => {
          const next = pending;
          setPending(null);
          setDirty(false);
          next?.();
        }}
      />
      {group && (
        <Confirm
          open={leaving}
          title={`Sair de ${group.name}?`}
          danger
          action="Sair do grupo"
          onCancel={() => setLeaving(false)}
          body={
            <>
              <p>
                {w.O}s {w.many} deste grupo saem da sua agenda, menos {w.o}s que você já confirmou.
              </p>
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
            setLeaving(false);
            groupActions.leave(group.id);
            toast(`Você saiu de ${group.name}`);
            // A private group disappears for whoever leaves it.
            if (group.visibility === "private" && !perms?.manager && !perms?.seeAccesses) onClose();
          }}
        />
      )}
    </>
  );
}
