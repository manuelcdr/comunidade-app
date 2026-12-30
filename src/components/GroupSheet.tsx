import { useEffect, useState, type ReactNode } from "react";
import {
  ArchiveRestore,
  ArrowLeft,
  Check,
  ChevronRight,
  LogIn,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { COMMUNITY, type EventContact, type GroupId } from "@/data/community";
import { GroupIcon } from "@/components/GroupCard";
import { ManageView } from "@/components/GroupManage";
import { NewGroupSheet } from "@/components/NewGroupSheet";
import { OrganizerPicker } from "@/components/OrganizerSelector";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Confirm, SheetFooter, Tabs } from "@/components/sheet-parts";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import {
  appStore,
  everyoneOf,
  findPerson,
  nameOf,
  permissionsFor,
  useApp,
  useRules,
  useWords,
} from "@/lib/app-store";
import { accessTexts, listText } from "@/lib/group-presentation";
import {
  effectiveMembers,
  isAutomatic,
  removeMember,
  type GroupPermissions,
  type GroupState,
} from "@/lib/group-rules";
import { searchPeople, toContact } from "@/lib/people";
import { ui } from "@/lib/ui-store";

type View = "profile" | "people" | "manage";
type PeopleTab = "participants" | "admins" | "responsibles";

const sameSet = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();

/** Avatar + name row that opens the person profile. */
export function PersonRow({
  id,
  reference,
  detail,
  action,
}: {
  id: string;
  /** Someone presented as a contact (responsible). */
  reference?: boolean;
  detail?: string | undefined;
  action?: ReactNode;
}) {
  const { people } = useApp();
  const p = findPerson(people, id);
  if (!p) return null;
  return (
    <div className="flex min-h-14 items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        className="h-auto min-h-12 min-w-0 flex-1 justify-start gap-3 rounded-xl px-2 text-left"
        onClick={() => ui.openPerson({ personId: id, reference })}
        aria-label={`Ver perfil de ${p.name}`}
      >
        <PersonAvatar person={p} />
        <span className="min-w-0 flex-1 whitespace-normal">
          <span className="block text-sm font-semibold">{p.name}</span>
          {detail && (
            <span className="block text-xs font-normal text-muted-foreground">{detail}</span>
          )}
        </span>
        <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
      </Button>
      {action}
    </div>
  );
}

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
  const texts = accessTexts(w);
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
    }
  }, [groupId]);

  const guard = (next: () => void) => {
    if (dirty) setPending(() => next);
    else next();
  };
  const group = groupId ? (groups[groupId] ?? null) : null;
  const perms = group ? permissionsFor(ctx, group.id) : null;
  const canManage = Boolean(
    perms &&
    group &&
    (perms.editProfile || perms.editAccess || perms.manageAccesses) &&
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
                  {!picking && (
                    <div className="flex shrink-0 items-center gap-2 px-3 pb-3 pt-1">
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
            appStore.setGroups((all, everyone) => removeMember(all, group.id, viewer, everyone));
            toast(`Você saiu de ${group.name}`);
            // A private group disappears for whoever leaves it.
            if (group.visibility === "private" && !perms?.manager && !perms?.seeAccesses) onClose();
          }}
        />
      )}
    </>
  );
}

function GroupProfile({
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
  const { groups, viewer, people } = useApp();
  const texts = accessTexts(useWords());
  const count = effectiveMembers(groups, group.id, everyoneOf(people)).length;
  const origin =
    group.mode === "all"
      ? "Todas as pessoas da comunidade participam automaticamente."
      : group.mode === "groups"
        ? `Participam automaticamente as pessoas de ${listText(group.sources.map((s) => groups[s]?.name ?? "outro grupo")) || "nenhum grupo"}.`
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
              appStore.patchGroup(group.id, { archived: undefined });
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
                  appStore.patchGroup(group.id, { members: [...group.members, viewer] });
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
              {group.responsibles.map((id) => (
                <PersonRow key={id} id={id} reference />
              ))}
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

function PeopleView({
  group,
  perms,
  setDirty,
  guard,
  onPicking,
}: {
  group: GroupState;
  perms: GroupPermissions;
  setDirty: (d: boolean) => void;
  guard: (f: () => void) => void;
  onPicking: (open: boolean) => void;
}) {
  const { groups, people } = useApp();
  const w = useWords();
  const texts = accessTexts(w);
  const global = group.id === COMMUNITY;
  const powered = group.accesses.length > 0;
  const tabs = (
    [
      ["participants", "Participantes", perms.viewParticipants],
      ["admins", "Administradores", perms.viewAdmins],
      ["responsibles", "Responsáveis", perms.viewResponsibles],
    ] as [PeopleTab, string, boolean][]
  )
    .filter((t) => t[2])
    .map(([key, label]) => [key, label] as [PeopleTab, string]);
  const [tab, setTab] = useState<PeopleTab>(tabs[0]![0]);
  const [search, setSearch] = useState("");
  const [picker, setPicker] = useState<"add" | "role" | null>(null);
  const [picked, setPicked] = useState<EventContact[]>([]);
  const [adding, setAdding] = useState<string[] | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [savingAdmins, setSavingAdmins] = useState(false);
  const members = effectiveMembers(groups, group.id, everyoneOf(people));
  const roleKey = tab === "admins" ? "admins" : "responsibles";
  const [draft, setDraft] = useState<string[] | null>(null);
  const saved = tab === "participants" ? [] : group[roleKey];
  const roleList = draft ?? saved;
  const canEditRole = tab === "admins" ? perms.assignAdmins : perms.editResponsibles;
  const changed = draft !== null && !sameSet(draft, saved);
  useEffect(() => setDirty(changed), [changed, setDirty]);
  useEffect(() => {
    onPicking(picker !== null);
    return () => onPicking(false);
  }, [picker, onPicking]);

  const names = (ids: string[]) => listText(ids.map((id) => nameOf(people, id)));
  const idsOf = (list: EventContact[]) => list.flatMap((c) => c.personId ?? []);
  const add = (ids: string[]) => {
    appStore.setGroups((all) => ({
      ...all,
      [group.id]: {
        ...all[group.id]!,
        members: [...new Set([...all[group.id]!.members, ...ids])],
      },
    }));
    toast(ids.length === 1 ? `${names(ids)} entrou no grupo` : "Participantes incluídos");
  };
  const saveRole = () => {
    appStore.patchGroup(group.id, { [roleKey]: draft! });
    setDraft(null);
    setSavingAdmins(false);
    toast("Alterações salvas");
  };

  if (picker) {
    const active = people.filter((p) => p.active);
    return (
      <OrganizerPicker
        selected={picked}
        onChange={(c) => setPicked(c)}
        // Admins only need to be registered; responsibles must participate.
        people={
          picker === "add"
            ? active.filter((p) => !members.includes(p.personId))
            : tab === "admins"
              ? active
              : active.filter((p) => members.includes(p.personId))
        }
        subtitle={group.name}
        backLabel="Voltar"
        title={
          picker === "add"
            ? "Adicionar participantes"
            : tab === "admins"
              ? global
                ? "Administração geral"
                : "Administradores do grupo"
              : "Responsáveis pelo grupo"
        }
        emptyText={
          picker === "add"
            ? "Todas as pessoas já participam."
            : "O grupo ainda não tem participantes."
        }
        onBack={() => setPicker(null)}
        onDone={() => {
          const ids = idsOf(picked);
          if (picker === "role") setDraft(ids);
          else if (ids.length && powered) setAdding(ids);
          else if (ids.length) add(ids);
          setPicker(null);
        }}
      />
    );
  }

  const list =
    tab === "participants"
      ? searchPeople(
          people.filter((p) => members.includes(p.personId)),
          search,
        )
          .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
          .map((p) => p.personId)
      : roleList;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Tabs
        tabs={tabs}
        value={tab}
        onChange={(t) =>
          guard(() => {
            setDraft(null);
            setSearch("");
            setTab(t);
          })
        }
      />
      {tab === "participants" && (
        <div className="relative shrink-0 px-5 pb-3">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-8 top-[22px] h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Buscar participante"
            placeholder="Buscar por nome"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 rounded-xl bg-card pl-9 text-base md:text-base"
          />
          {isAutomatic(group.mode) && (
            <p className="mt-2 text-sm text-muted-foreground">
              Participação automática:{" "}
              {group.mode === "all"
                ? "todas as pessoas da comunidade"
                : `pessoas de ${listText(group.sources.map((s) => groups[s]?.name ?? "outro grupo"))}`}
              .
            </p>
          )}
        </div>
      )}
      {tab !== "participants" && (
        <p className="shrink-0 px-5 pb-2 text-sm text-muted-foreground">
          {tab === "responsibles"
            ? `Referências do grupo na vida real. São sugeridos como organizadores de nov${w.o}s ${w.many}.`
            : global
              ? "Têm todos os acessos da comunidade. Sempre precisa haver pelo menos uma pessoa."
              : `Cuidam do grupo no app e criam ${w.many} para ele. Não precisam participar.`}
        </p>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3" data-vaul-no-drag>
        {list.length === 0 && (
          <p role="status" className="p-3 text-sm text-muted-foreground">
            {search
              ? "Nenhuma pessoa encontrada."
              : tab === "participants"
                ? "Nenhum participante ainda."
                : "Ninguém neste papel ainda."}
          </p>
        )}
        {list.map((id) => (
          <PersonRow
            key={id}
            id={id}
            reference={tab === "responsibles"}
            detail={
              tab === "admins" && !members.includes(id) ? "Administra sem participar" : undefined
            }
            action={
              tab === "participants" && perms.editParticipants ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 shrink-0 rounded-full text-muted-foreground"
                  aria-label={`Remover ${nameOf(people, id)}`}
                  onClick={() => setRemoving(id)}
                >
                  <X aria-hidden className="h-4 w-4" />
                </Button>
              ) : undefined
            }
          />
        ))}
      </div>
      {tab === "participants" && perms.editParticipants && (
        <SheetFooter>
          <Button
            type="button"
            variant="secondary"
            className="h-11 w-full rounded-xl font-bold"
            onClick={() => {
              setPicked([]);
              setPicker("add");
            }}
          >
            <UserPlus className="h-4 w-4" aria-hidden />
            Adicionar participantes
          </Button>
        </SheetFooter>
      )}
      {tab === "participants" && powered && perms.manager && !perms.editParticipants && (
        <p className="shrink-0 px-5 pb-6 pt-3 text-sm text-muted-foreground">
          Só a administração da comunidade muda os participantes deste grupo.
        </p>
      )}
      {tab !== "participants" && canEditRole && (
        <SheetFooter>
          {tab === "admins" && global && roleList.length === 0 && (
            <p role="alert" className="pb-3 text-sm font-semibold text-destructive">
              Escolha pelo menos uma pessoa para a administração geral.
            </p>
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              className="h-11 flex-1 rounded-xl font-bold"
              onClick={() => {
                setPicked(roleList.flatMap((id) => findPerson(people, id) ?? []).map(toContact));
                setPicker("role");
              }}
            >
              Alterar
            </Button>
            {changed && (
              <Button
                type="button"
                className="h-11 flex-1 rounded-xl font-bold"
                disabled={tab === "admins" && global && roleList.length === 0}
                onClick={() => (tab === "admins" && global ? setSavingAdmins(true) : saveRole())}
              >
                Salvar
              </Button>
            )}
          </div>
        </SheetFooter>
      )}

      <Confirm
        open={adding !== null}
        title={`Incluir em ${group.name}?`}
        action="Incluir"
        onCancel={() => setAdding(null)}
        body={
          <>
            <p className="font-semibold text-foreground">
              {names(adding ?? [])} {adding?.length === 1 ? "poderá" : "poderão"}:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              {group.accesses.map((key) => (
                <li key={key}>{texts[key].verb}</li>
              ))}
            </ul>
          </>
        }
        onConfirm={() => {
          add(adding!);
          setAdding(null);
        }}
      />
      <Confirm
        open={savingAdmins}
        title="Mudar a administração geral?"
        action="Mudar"
        onCancel={() => setSavingAdmins(false)}
        onConfirm={saveRole}
        body={
          <>
            {draft && draft.some((id) => !saved.includes(id)) && (
              <p>
                Passam a ter todos os acessos:{" "}
                <strong className="text-foreground">
                  {names(draft.filter((id) => !saved.includes(id)))}
                </strong>
                .
              </p>
            )}
            {draft && saved.some((id) => !draft.includes(id)) && (
              <p>
                Deixam a administração geral:{" "}
                <strong className="text-foreground">
                  {names(saved.filter((id) => !draft.includes(id)))}
                </strong>
                .
              </p>
            )}
          </>
        }
      />
      <Confirm
        open={removing !== null}
        title={`Remover ${removing ? nameOf(people, removing) : ""}?`}
        danger
        action="Remover"
        onCancel={() => setRemoving(null)}
        body={
          <>
            <p>
              A pessoa deixa de participar do grupo, mas continua cadastrada na comunidade e nas
              presenças que já confirmou.
            </p>
            {removing && group.responsibles.includes(removing) && (
              <p className="font-semibold text-foreground">
                Também deixa de ser responsável pelo grupo.
              </p>
            )}
            {powered && (
              <p className="font-semibold text-foreground">
                Deixa de poder {listText(group.accesses.map((key) => texts[key].verb))}, a não ser
                que outro grupo dê o mesmo acesso.
              </p>
            )}
          </>
        }
        onConfirm={() => {
          appStore.setGroups((all, everyone) => removeMember(all, group.id, removing!, everyone));
          setRemoving(null);
          toast("Participante removido");
        }}
      />
    </div>
  );
}
