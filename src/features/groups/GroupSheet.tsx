import { useEffect, useRef, useState } from "react";
import { ArchiveRestore, Check, LogIn, LogOut, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { effectiveMembers, sourceNames } from "@/domain/groups";
import { everyoneOf } from "@/domain/people";
import { permissionsFor, type GroupPermissions } from "@/domain/permissions";
import { COMMUNITY, type GroupId, type GroupState } from "@/domain/types";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useAccessTexts } from "@/features/groups/access-texts";
import { modeHelp } from "@/features/groups/group-form";
import { stayRule } from "@/features/groups/stay-texts";
import { LeaveGroup } from "@/features/groups/LeaveGroup";
import { ManageLink, ProfileHeader, ProfileLink } from "@/features/groups/ProfileParts";
import { ResponsibleList } from "@/features/groups/ResponsibleList";
import { WhatsappGroupButton } from "@/features/groups/WhatsappGroupButton";
import { PlaceSheet } from "@/features/shell/PlaceSheet";
import { useCloseSheet } from "@/features/shell/use-close-sheet";
import { groupActions } from "@/store/actions/groups";
import { useApp, useRules, useWords } from "@/store/hooks";

/** A group: what it is, who to talk to and how to take part. Without `id`, it waits closed. */
export function GroupSheet({ id, open }: { id: GroupId | null; open: boolean }) {
  const { groups } = useApp();
  const ctx = useRules();
  // "Toda a comunidade" has its own sheet.
  const group = id && id !== COMMUNITY ? groups[id] : undefined;
  const perms = group && permissionsFor(ctx, group.id);
  const allowed = Boolean(perms?.canSee);
  const close = useCloseSheet();
  const [seen, setSeen] = useState<GroupId | null>(null);
  if (open && allowed && seen !== id) setSeen(id);
  // Leaving a private group takes it away from whoever left.
  const lost = open && seen === id && !allowed;
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (lost) latest.current();
  }, [lost]);

  // Always the same sheet, whatever it shows, so that it slides up and down as one.
  if (!group || !perms || (!allowed && seen !== id))
    return (
      <PlaceSheet open={open} className="py-8 text-center">
        <DrawerTitle className="font-display text-xl font-semibold">
          Este grupo não está disponível
        </DrawerTitle>
        <DrawerDescription className="mt-2">
          Ele não existe mais ou é só para quem tem acesso.
        </DrawerDescription>
      </PlaceSheet>
    );
  return (
    <PlaceSheet
      open={open}
      action={
        perms.canManage && (
          <ManageLink
            label={`Gerenciar ${group.name}`}
            to="/comunidade/grupos/$grupo/gerenciar"
            params={{ grupo: group.id }}
          />
        )
      }
      footer={
        perms.viewWhatsapp && (
          <SheetFooter>
            <WhatsappGroupButton href={group.whatsapp} />
          </SheetFooter>
        )
      }
    >
      <Group key={group.id} group={group} perms={perms} />
    </PlaceSheet>
  );
}

function Group({ group, perms }: { group: GroupState; perms: GroupPermissions }) {
  const [leaving, setLeaving] = useState(false);
  const params = { grupo: group.id };
  const { groups, people } = useApp();
  const texts = useAccessTexts();
  const count = effectiveMembers(groups, group.id, everyoneOf(people)).length;
  const origin =
    group.mode === "all"
      ? modeHelp.all
      : group.mode === "groups"
        ? `Participam automaticamente as pessoas de ${sourceNames(groups, group) || "nenhum grupo"}.`
        : null;
  const w = useWords();
  const stay = perms.manager ? stayRule(group, groups, w) : null;
  const shield = perms.seeAccesses && group.accesses.length > 0;
  return (
    <>
      <ProfileHeader
        group={group}
        shield={shield}
        note={
          group.archived ? "Grupo arquivado" : group.visibility === "private" && "Grupo privativo"
        }
      />

      {group.archived && perms.manageAccesses && (
        <Button
          type="button"
          className="tap-target mt-4 h-11 w-full rounded-xl text-base font-bold"
          onClick={() => {
            groupActions.restore(group.id);
            toast("Grupo reativado");
          }}
        >
          <ArchiveRestore aria-hidden className="h-5 w-5" />
          Reativar grupo
        </Button>
      )}

      {shield && (
        <section className="mt-4 rounded-2xl border border-border bg-card p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <ShieldCheck aria-hidden className="h-4 w-4" />O que este grupo pode
          </h2>
          <ul className="mt-2 space-y-1.5 text-sm text-foreground/80">
            {group.accesses.map((key) => (
              <li key={key} className="flex gap-2">
                <span
                  aria-hidden
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/50"
                />
                <span className="first-letter:uppercase">{texts[key].verb}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!group.archived && (perms.isMember || perms.canJoin) && (
        <div className="mt-4 space-y-1">
          {perms.isMember ? (
            <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent/15 text-sm font-bold text-accent">
              <Check aria-hidden className="h-5 w-5" />
              Você participa
            </div>
          ) : (
            <Button
              type="button"
              className="tap-target h-11 w-full rounded-xl text-base font-bold"
              onClick={() => {
                groupActions.join(group.id);
                toast(`Você agora participa de ${group.name}`);
              }}
            >
              <LogIn className="h-5 w-5" aria-hidden />
              Participar do grupo
            </Button>
          )}
          {origin && perms.isMember && (
            <p className="pt-1 text-center text-sm text-muted-foreground">{origin}</p>
          )}
          {perms.canLeave && (
            <Button
              type="button"
              variant="ghost"
              className="tap-target h-11 w-full rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground"
              onClick={() => setLeaving(true)}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Sair do grupo
            </Button>
          )}
        </div>
      )}

      <div className="mt-5 empty:hidden">
        <ResponsibleList title="Responsáveis pelo grupo" ids={group.responsibles} />
      </div>

      {(perms.viewParticipants || perms.viewAdmins) && (
        <ProfileLink icon={Users} to="/comunidade/grupos/$grupo/pessoas" params={params}>
          Pessoas
          {perms.viewParticipants && ` · ${count}`}
        </ProfileLink>
      )}
      {stay && <p className="mt-3 px-2 text-sm text-muted-foreground">{stay}</p>}
      <LeaveGroup group={group} open={leaving} onClose={() => setLeaving(false)} />
    </>
  );
}
