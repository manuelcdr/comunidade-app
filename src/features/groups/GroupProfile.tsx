import {
  ArchiveRestore,
  Check,
  ChevronRight,
  LogIn,
  LogOut,
  MessageCircle,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { effectiveMembers, sourceNames } from "@/domain/groups";
import { everyoneOf, findPerson } from "@/domain/people";
import type { GroupPermissions } from "@/domain/permissions";
import { COMMUNITY, type GroupState } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { accessTexts } from "@/features/groups/access-texts";
import { modeHelp } from "@/features/groups/group-form";
import { GroupIcon } from "@/features/groups/GroupIcon";
import { PersonRow } from "@/features/people/PersonRow";
import { groupActions } from "@/store/actions/groups";
import { useApp, useWords } from "@/store/hooks";

/** First view of a group: what it is, who to talk to and how to take part. */
export function GroupProfile({
  group,
  perms,
  canManage,
  onPeople,
  onManage,
  onLeave,
}: {
  group: GroupState;
  perms: GroupPermissions;
  canManage: boolean;
  onPeople: () => void;
  onManage: () => void;
  onLeave: () => void;
}) {
  const { groups, people } = useApp();
  const texts = accessTexts(useWords());
  const count = effectiveMembers(groups, group.id, everyoneOf(people)).length;
  const origin =
    group.mode === "all"
      ? modeHelp.all
      : group.mode === "groups"
        ? `Participam automaticamente as pessoas de ${sourceNames(groups, group) || "nenhum grupo"}.`
        : null;
  const shield = perms.seeAccesses && group.accesses.length > 0;
  return (
    <div className="relative flex min-h-0 flex-col">
      {canManage && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Gerenciar ${group.name}`}
          onClick={onManage}
          className="absolute right-3 top-1 z-10 h-11 w-11 rounded-full text-muted-foreground hover:text-foreground"
        >
          <Settings aria-hidden className="h-5 w-5" />
        </Button>
      )}
      <div className="min-h-0 overflow-y-auto px-6 pb-2 pt-4" data-vaul-no-drag>
        <div className="text-center">
          <div className="flex justify-center">
            <GroupIcon group={group} size="lg" shield={shield} />
          </div>
          <DrawerTitle className="mt-3 font-display text-2xl font-semibold leading-tight">
            {group.name}
          </DrawerTitle>
          <DrawerDescription className="mt-1 text-base leading-relaxed">
            {group.description}
          </DrawerDescription>
          {(group.visibility === "private" || group.archived) && (
            <p className="mt-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {group.archived ? "Grupo arquivado" : "Grupo privativo"}
            </p>
          )}
        </div>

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
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <ShieldCheck aria-hidden className="h-4 w-4" />O que este grupo pode
            </h3>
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

        {!group.archived && group.id !== COMMUNITY && (perms.isMember || perms.canJoin) && (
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
                onClick={onLeave}
              >
                <LogOut className="h-4 w-4" aria-hidden />
                Sair do grupo
              </Button>
            )}
          </div>
        )}
        {group.id === COMMUNITY && origin && (
          <p className="mt-3 text-center text-sm text-muted-foreground">{origin}</p>
        )}

        {group.responsibles.length > 0 && (
          <section className="mt-5">
            <h3 className="px-2 text-sm font-bold">Responsáveis pelo grupo</h3>
            <p className="px-2 text-xs text-muted-foreground">
              Referências para dúvidas e contato.
            </p>
            <div className="mt-1">
              {group.responsibles.map((id) => {
                const person = findPerson(people, id);
                return person && <PersonRow key={id} person={person} reference />;
              })}
            </div>
          </section>
        )}

        {(perms.viewParticipants || perms.viewAdmins) && (
          <Button
            type="button"
            variant="ghost"
            onClick={onPeople}
            className="mt-3 h-12 w-full justify-between rounded-xl bg-secondary px-4 text-base font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            <span className="flex items-center gap-2">
              <Users className="h-5 w-5" aria-hidden />
              Pessoas
              {perms.viewParticipants && ` · ${count}`}
            </span>
            <ChevronRight className="h-5 w-5" aria-hidden />
          </Button>
        )}
      </div>
      {perms.viewWhatsapp ? (
        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
          <Button
            asChild
            className="tap-target h-12 w-full rounded-xl bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90"
          >
            <a href={group.whatsapp} target="_blank" rel="noreferrer">
              <MessageCircle className="h-5 w-5" aria-hidden />
              Abrir grupo no WhatsApp
            </a>
          </Button>
        </div>
      ) : (
        <div className="pb-[max(1.25rem,env(safe-area-inset-bottom))]" />
      )}
    </div>
  );
}
