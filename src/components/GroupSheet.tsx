import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  LogIn,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { EventContact, GroupId } from "@/data/community";
import {
  normalizeName,
  peopleDirectory,
  personKey,
  type RegisteredPerson,
} from "@/data/organizers";
import {
  accessImpact,
  applyAccess,
  effectiveMembers,
  isAutomatic,
  isValidWhatsappLink,
  removeMember,
  sourceAllowed,
  type AccessChange,
  type ColorKey,
  type GroupState,
  type ParticipationMode,
  type Visibility,
} from "@/lib/group-rules";
import { everyone, groupStore, permissionsFor, useGroupStore, viewerId } from "@/lib/group-store";
import { colorLabels, colorSolid } from "@/lib/group-presentation";
import luciaPhoto from "@/assets/participant-lucia.jpg";
import { GroupIcon } from "@/components/GroupCard";
import { SymbolPicker } from "@/components/SymbolPicker";
import { symbolLabel } from "@/lib/symbols";
import { OrganizerPicker } from "@/components/OrganizerSelector";
import { PersonProfileSheet, type PersonProfile } from "@/components/PersonProfileSheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type View = "profile" | "people" | "manage";
type PeopleTab = "participants" | "admins" | "responsibles";
type ManageTab = "info" | "access" | "grants";

const person = (id: string) => peopleDirectory.find((p) => p.personId === id);
const toContact = ({ initials: _i, ...p }: RegisteredPerson): EventContact => ({ ...p });
const idsOf = (contacts: EventContact[]) =>
  contacts
    .map((c) => peopleDirectory.find((p) => personKey(p) === personKey(c))?.personId)
    .filter(Boolean) as string[];
const toProfile = (p: RegisteredPerson): PersonProfile => ({
  name: p.name,
  initials: p.initials,
  phone: p.phone,
  role: p.role,
  ...(p.photo ? { photo: "lucia" as const } : {}),
});
const sameSet = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();
const names = (ids: string[]) => ids.map((id) => person(id)?.name ?? id).join(", ");

export const modeLabels: Record<ParticipationMode, string> = {
  open: "Aberta",
  managed: "Gerenciada",
  all: "Toda a comunidade",
  groups: "Participantes de outros grupos",
};
const modeHelp: Record<ParticipationMode, string> = {
  open: "A pessoa pode entrar e sair.",
  managed: "Inclusão por alguém autorizado; o participante pode sair.",
  all: "Todas as pessoas da comunidade participam automaticamente.",
  groups: "Participam automaticamente as pessoas dos grupos escolhidos.",
};

/** Avatar + name row that opens the existing person profile. */
export function PersonRow({
  id,
  onOpen,
  action,
}: {
  id: string;
  onOpen: (p: PersonProfile) => void;
  action?: ReactNode;
}) {
  const p = person(id);
  if (!p) return null;
  return (
    <div className="flex min-h-14 items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        className="h-auto min-h-12 flex-1 justify-start gap-3 rounded-xl px-2 text-left"
        onClick={() => onOpen(toProfile(p))}
        aria-label={`Ver perfil de ${p.name}`}
      >
        {p.photo ? (
          <img src={luciaPhoto} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground"
          >
            {p.initials}
          </span>
        )}
        <span className="min-w-0 flex-1 whitespace-normal text-sm font-semibold">{p.name}</span>
        <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
      </Button>
      {action}
    </div>
  );
}

function Confirm({
  open,
  title,
  body,
  action,
  danger,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: ReactNode;
  action: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent className="max-w-sm rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-sm text-muted-foreground">{body}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Voltar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={
              danger ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""
            }
          >
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: [T, string][];
  value: T;
  onChange: (t: T) => void;
}) {
  if (tabs.length < 2) return null;
  return (
    <div role="tablist" className="mx-5 mb-3 flex shrink-0 gap-1 rounded-xl bg-secondary p-1">
      {tabs.map(([key, label]) => (
        <button
          key={key}
          role="tab"
          type="button"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`min-h-10 min-w-0 flex-1 truncate rounded-lg px-1 font-bold transition-colors ${tabs.length > 2 ? "text-xs" : "text-sm"} ${value === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Footer({ children }: { children: ReactNode }) {
  return (
    <div className="shrink-0 border-t border-border bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_12px_-10px_hsl(0_0%_0%/0.25)]">
      {children}
    </div>
  );
}

/** Group profile and its inner people/management views inside one bottom sheet. */
export function GroupSheet({ groupId, onClose }: { groupId: GroupId | null; onClose: () => void }) {
  const store = useGroupStore();
  const [view, setView] = useState<View>("profile");
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [profile, setProfile] = useState<PersonProfile | null>(null);
  const [leaving, setLeaving] = useState(false);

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
  const group = groupId ? store.groups[groupId] : null;
  const perms = groupId ? permissionsFor(store, groupId) : null;

  return (
    <>
      <Drawer
        open={group !== null}
        onOpenChange={(o) => {
          if (!o) guard(onClose);
        }}
      >
        <DrawerContent
          className={`mx-auto max-w-xl ${view === "profile" ? "max-h-[94dvh]" : "h-[94dvh]"}`}
        >
          {group && perms && (
            <>
              {view === "profile" && (
                <GroupProfile
                  group={group}
                  perms={perms}
                  onPeople={() => setView("people")}
                  onManage={() => setView("manage")}
                  onOpenPerson={setProfile}
                  onLeave={() => setLeaving(true)}
                />
              )}
              {view !== "profile" && (
                <>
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
                    <GroupIcon group={group} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        {group.name}
                      </p>
                      <DrawerTitle className="font-display text-xl font-semibold leading-tight">
                        {view === "people" ? "Pessoas" : "Gerenciar grupo"}
                      </DrawerTitle>
                    </div>
                    <DrawerDescription className="sr-only">
                      {view === "people"
                        ? `Pessoas de ${group.name}`
                        : `Gerenciamento de ${group.name}`}
                    </DrawerDescription>
                  </div>
                  {view === "people" ? (
                    <PeopleView
                      group={group}
                      perms={perms}
                      setDirty={setDirty}
                      guard={guard}
                      onOpenPerson={setProfile}
                    />
                  ) : (
                    <ManageView group={group} perms={perms} setDirty={setDirty} guard={guard} />
                  )}
                </>
              )}
            </>
          )}
        </DrawerContent>
      </Drawer>
      <PersonProfileSheet person={profile} onOpenChange={(o) => !o && setProfile(null)} />
      <Confirm
        open={pending !== null}
        title="Descartar alterações?"
        body="As alterações que ainda não foram salvas serão perdidas."
        action="Descartar"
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
              <p>Você deixará de participar deste grupo. Os encontros já criados não mudam.</p>
              {(group.admins.includes(viewerId) || group.responsibles.includes(viewerId)) && (
                <p className="font-semibold text-foreground">
                  Você também deixará de ser{" "}
                  {[
                    group.admins.includes(viewerId) && "administradora",
                    group.responsibles.includes(viewerId) && "responsável",
                  ]
                    .filter(Boolean)
                    .join(" e ")}{" "}
                  do grupo.
                </p>
              )}
            </>
          }
          onConfirm={() => {
            setLeaving(false);
            groupStore.setGroups(removeMember(store.groups, group.id, viewerId, everyone()));
          }}
        />
      )}
    </>
  );
}

type Perms = ReturnType<typeof permissionsFor>;

function GroupProfile({
  group,
  perms,
  onPeople,
  onManage,
  onOpenPerson,
  onLeave,
}: {
  group: GroupState;
  perms: Perms;
  onPeople: () => void;
  onManage: () => void;
  onOpenPerson: (p: PersonProfile) => void;
  onLeave: () => void;
}) {
  const store = useGroupStore();
  const automatic = isAutomatic(group.mode);
  const origin =
    group.mode === "all"
      ? "Todas as pessoas da comunidade participam automaticamente."
      : group.mode === "groups"
        ? `Participam automaticamente as pessoas de ${group.sources.map((s) => store.groups[s].name).join(" e ") || "nenhum grupo"}.`
        : null;
  const canManage = perms.editProfile || perms.editAccess || perms.manageGrants;
  const banner =
    "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent/15 text-sm font-bold text-accent";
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
      <div className="min-h-0 overflow-y-auto px-6 pb-2 pt-4">
        <div className="text-center">
          <div className="flex justify-center">
            <GroupIcon group={group} size="lg" />
          </div>
          <DrawerTitle className="mt-3 font-display text-2xl font-semibold leading-tight">
            {group.name}
          </DrawerTitle>
          <DrawerDescription className="mt-1 text-base leading-relaxed">
            {group.description}
          </DrawerDescription>
          {group.visibility === "private" && (
            <p className="mt-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Grupo privativo
            </p>
          )}
        </div>

        {group.id !== "comunidade" && (perms.isMember || perms.canJoin) && (
          <div className="mt-4 space-y-1">
            {perms.isMember ? (
              <div className={banner}>
                <Check aria-hidden className="h-5 w-5" />
                Você participa
              </div>
            ) : (
              <Button
                type="button"
                className="tap-target h-11 w-full rounded-xl text-base font-bold"
                onClick={() =>
                  groupStore.patchGroup(group.id, { members: [...group.members, viewerId] })
                }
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
                className="tap-target h-10 w-full rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground"
                onClick={onLeave}
              >
                <LogOut className="h-4 w-4" aria-hidden />
                Sair do grupo
              </Button>
            )}
          </div>
        )}
        {group.id === "comunidade" && origin && (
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
                <PersonRow key={id} id={id} onOpen={onOpenPerson} />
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
              {perms.viewParticipants &&
                ` · ${effectiveMembers(store.groups, group.id, everyone()).length}`}
            </span>
            <ChevronRight className="h-5 w-5" aria-hidden />
          </Button>
        )}
        {automatic && group.id !== "comunidade" && (
          <p className="sr-only">Participação automática, sem entrada ou saída individual.</p>
        )}
      </div>
      {perms.viewWhatsapp && (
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
      )}
      {!perms.viewWhatsapp && <div className="pb-[max(1.25rem,env(safe-area-inset-bottom))]" />}
    </div>
  );
}

function PeopleView({
  group,
  perms,
  setDirty,
  guard,
  onOpenPerson,
}: {
  group: GroupState;
  perms: Perms;
  setDirty: (d: boolean) => void;
  guard: (f: () => void) => void;
  onOpenPerson: (p: PersonProfile) => void;
}) {
  const store = useGroupStore();
  const tabs = (
    [
      ["participants", "Participantes", perms.viewParticipants],
      ["admins", "Administradores", perms.viewAdmins],
      ["responsibles", "Responsáveis", perms.viewResponsibles],
    ] as const
  )
    .filter((t) => t[2])
    .map(([k, l]) => [k, l] as [PeopleTab, string]);
  const [tab, setTab] = useState<PeopleTab>(tabs[0]![0]);
  const [search, setSearch] = useState("");
  const [picker, setPicker] = useState<"add" | "role" | null>(null);
  const [picked, setPicked] = useState<EventContact[]>([]);
  const [removing, setRemoving] = useState<string | null>(null);
  const members = effectiveMembers(store.groups, group.id, everyone());
  const roleKey = tab === "admins" ? "admins" : "responsibles";
  const [draft, setDraft] = useState<string[] | null>(null);
  const saved = tab === "participants" ? [] : group[roleKey];
  const roleList = draft ?? saved;
  const canEditRole = tab === "admins" ? perms.assignAdmins : perms.editResponsibles;
  const changed = draft !== null && !sameSet(draft, saved);
  useEffect(() => setDirty(changed), [changed, setDirty]);

  if (picker) {
    const people =
      picker === "add"
        ? peopleDirectory.filter((p) => !members.includes(p.personId))
        : peopleDirectory.filter((p) => members.includes(p.personId));
    return (
      <OrganizerPicker
        selected={picked}
        onChange={(c) => setPicked(c)}
        people={people}
        subtitle={group.name}
        backLabel="Voltar"
        title={
          picker === "add"
            ? "Adicionar participantes"
            : tab === "admins"
              ? "Administradores do grupo"
              : "Responsáveis pelo grupo"
        }
        emptyText={
          picker === "add"
            ? "Todas as pessoas já participam."
            : "O grupo ainda não tem participantes."
        }
        onDone={() => {
          if (picker === "add") {
            if (picked.length)
              groupStore.patchGroup(group.id, { members: [...group.members, ...idsOf(picked)] });
          } else setDraft(idsOf(picked));
          setPicker(null);
        }}
      />
    );
  }

  const list =
    tab === "participants"
      ? members.filter((id) =>
          normalizeName(person(id)?.name ?? "").includes(normalizeName(search)),
        )
      : roleList;
  const removingRoles = removing
    ? [
        group.admins.includes(removing) && "administrador",
        group.responsibles.includes(removing) && "responsável",
      ].filter(Boolean)
    : [];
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
            aria-label="Buscar participante por nome"
            placeholder="Buscar por nome"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 rounded-xl bg-card pl-9"
          />
          {isAutomatic(group.mode) && (
            <p className="mt-2 text-sm text-muted-foreground">
              Participação automática:{" "}
              {group.mode === "all"
                ? "todas as pessoas da comunidade"
                : `pessoas de ${group.sources.map((s) => store.groups[s].name).join(" e ")}`}
              .
            </p>
          )}
        </div>
      )}
      {tab !== "participants" && (
        <p className="shrink-0 px-5 pb-2 text-sm text-muted-foreground">
          {tab === "admins"
            ? "Gerenciam este grupo no app. Não administram a comunidade."
            : "Referências do grupo na vida real. São sugeridos como organizadores de novos encontros."}
        </p>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3" data-vaul-no-drag>
        {list.length === 0 && (
          <p role="status" className="p-3 text-sm text-muted-foreground">
            {search
              ? "Nenhuma pessoa encontrada."
              : tab === "participants"
                ? "Nenhum participante."
                : "Ninguém neste papel ainda."}
          </p>
        )}
        {list.map((id) => (
          <PersonRow
            key={id}
            id={id}
            onOpen={onOpenPerson}
            action={
              tab === "participants" && perms.editParticipants ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 shrink-0 rounded-full text-muted-foreground"
                  aria-label={`Remover ${person(id)?.name}`}
                  onClick={() => setRemoving(id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              ) : undefined
            }
          />
        ))}
      </div>
      {tab === "participants" && perms.editParticipants && (
        <Footer>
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
        </Footer>
      )}
      {tab !== "participants" && canEditRole && (
        <Footer>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              className="h-11 flex-1 rounded-xl font-bold"
              onClick={() => {
                setPicked(roleList.map((id) => toContact(person(id)!)));
                setPicker("role");
              }}
            >
              Alterar
            </Button>
            {changed && (
              <Button
                type="button"
                className="h-11 flex-1 rounded-xl font-bold"
                onClick={() => {
                  groupStore.patchGroup(group.id, { [roleKey]: draft! });
                  setDraft(null);
                }}
              >
                Salvar
              </Button>
            )}
          </div>
        </Footer>
      )}
      <Confirm
        open={removing !== null}
        title={`Remover ${person(removing ?? "")?.name ?? ""}?`}
        danger
        action="Remover"
        onCancel={() => setRemoving(null)}
        body={
          <>
            <p>
              A pessoa deixa de participar do grupo, mas continua cadastrada na comunidade.
              Encontros já criados não mudam.
            </p>
            {removingRoles.length > 0 && (
              <p className="font-semibold text-foreground">
                Também deixará de ser {removingRoles.join(" e ")} do grupo.
              </p>
            )}
          </>
        }
        onConfirm={() => {
          groupStore.setGroups(removeMember(store.groups, group.id, removing!, everyone()));
          setRemoving(null);
        }}
      />
    </div>
  );
}

function ManageView({
  group,
  perms,
  setDirty,
  guard,
}: {
  group: GroupState;
  perms: Perms;
  setDirty: (d: boolean) => void;
  guard: (f: () => void) => void;
}) {
  const tabs = (
    [
      ["info", "Perfil", perms.editProfile],
      ["access", "Acesso", perms.editAccess],
      ["grants", "Administração", perms.manageGrants],
    ] as const
  )
    .filter((t) => t[2])
    .map(([k, l]) => [k, l] as [ManageTab, string]);
  const [tab, setTab] = useState<ManageTab>(tabs[0]![0]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Tabs tabs={tabs} value={tab} onChange={(t) => guard(() => setTab(t))} />
      {tab === "info" && <InfoForm key={`info-${group.id}`} group={group} setDirty={setDirty} />}
      {tab === "access" && (
        <AccessForm key={`access-${group.id}`} group={group} setDirty={setDirty} />
      )}
      {tab === "grants" && (
        <GrantsForm key={`grants-${group.id}`} group={group} setDirty={setDirty} />
      )}
    </div>
  );
}

const field = "block text-sm font-bold";
const optionCls = (on: boolean) =>
  `flex min-h-12 w-full items-start gap-3 rounded-xl border p-3 text-left text-sm ${on ? "border-primary bg-primary/5" : "border-border bg-card"}`;
const Radio = ({ on }: { on: boolean }) => (
  <span
    aria-hidden
    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-primary" : "border-selection-border"}`}
  >
    {on && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
  </span>
);

function InfoForm({ group, setDirty }: { group: GroupState; setDirty: (d: boolean) => void }) {
  const initial = {
    name: group.name,
    description: group.description,
    icon: group.icon,
    color: group.color,
    whatsapp: group.whatsapp ?? "",
  };
  const [d, setD] = useState(initial);
  const [picking, setPicking] = useState(false);
  const changed = JSON.stringify(d) !== JSON.stringify(initial);
  useEffect(() => setDirty(changed), [changed, setDirty]);
  const linkError =
    d.whatsapp.trim() && !isValidWhatsappLink(d.whatsapp)
      ? "Use um link de convite como https://chat.whatsapp.com/…"
      : "";
  const valid = d.name.trim() && !linkError;
  return (
    <>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-6" data-vaul-no-drag>
        <label className={field}>
          Nome
          <Input
            value={d.name}
            onChange={(e) => setD({ ...d, name: e.target.value })}
            className="mt-1.5 h-11 rounded-xl bg-card font-normal"
          />
        </label>
        <label className={field}>
          Descrição
          <Textarea
            value={d.description}
            onChange={(e) => setD({ ...d, description: e.target.value })}
            className="mt-1.5 rounded-xl bg-card font-normal"
            rows={3}
          />
        </label>
        <div>
          <span className={field}>Ícone ou emoji</span>
          <Button
            type="button"
            variant="secondary"
            className="mt-1.5 h-12 w-full justify-start gap-3 rounded-xl"
            onClick={() => setPicking(true)}
          >
            <GroupIcon group={d} size="sm" />
            {symbolLabel(d.icon)}
          </Button>
        </div>
        {picking && (
          <SymbolPicker
            value={d.icon}
            color={d.color}
            onClose={() => setPicking(false)}
            onSelect={(icon) => setD({ ...d, icon })}
          />
        )}
        <fieldset>
          <legend className={field}>Cor</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {(Object.keys(colorSolid) as ColorKey[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-label={colorLabels[k]}
                aria-pressed={d.color === k}
                onClick={() => setD({ ...d, color: k })}
                className={`grid h-11 w-11 place-items-center rounded-full ring-offset-2 ring-offset-background ${colorSolid[k]} ${d.color === k ? "ring-2 ring-foreground" : ""}`}
              >
                {d.color === k && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </fieldset>
        <label className={field}>
          Link do grupo de WhatsApp{" "}
          <span className="font-normal text-muted-foreground">(opcional)</span>
          <Input
            value={d.whatsapp}
            onChange={(e) => setD({ ...d, whatsapp: e.target.value })}
            placeholder="https://chat.whatsapp.com/…"
            inputMode="url"
            aria-invalid={Boolean(linkError)}
            className="mt-1.5 h-11 rounded-xl bg-card font-normal"
          />
        </label>
        {linkError && (
          <p role="alert" className="-mt-3 text-sm text-destructive">
            {linkError}
          </p>
        )}
        {d.whatsapp && (
          <Button
            type="button"
            variant="ghost"
            className="-mt-3 h-11 px-2 text-muted-foreground"
            onClick={() => setD({ ...d, whatsapp: "" })}
          >
            Remover link
          </Button>
        )}
      </div>
      <Footer>
        <Button
          type="button"
          className="h-11 w-full rounded-xl font-bold"
          disabled={!changed || !valid}
          onClick={() =>
            groupStore.patchGroup(group.id, {
              name: d.name.trim(),
              description: d.description.trim(),
              icon: d.icon,
              color: d.color,
              whatsapp: d.whatsapp.trim() || undefined,
            })
          }
        >
          Salvar alterações
        </Button>
      </Footer>
    </>
  );
}

function AccessForm({ group, setDirty }: { group: GroupState; setDirty: (d: boolean) => void }) {
  const store = useGroupStore();
  const initial: AccessChange = {
    visibility: group.visibility,
    mode: group.mode,
    sources: group.sources,
  };
  const [d, setD] = useState<AccessChange>(initial);
  const [confirm, setConfirm] = useState(false);
  const changed =
    d.visibility !== initial.visibility ||
    d.mode !== initial.mode ||
    !sameSet(d.sources, initial.sources);
  useEffect(() => setDirty(changed), [changed, setDirty]);
  const valid = d.mode !== "groups" || d.sources.length > 0;
  const impact = accessImpact(store.groups, group.id, d, everyone());
  const save = () => {
    groupStore.setGroups(applyAccess(store.groups, group.id, d, everyone()));
    setConfirm(false);
  };
  const candidates = (Object.keys(store.groups) as GroupId[]).filter(
    (id) => id !== group.id && id !== "comunidade",
  );
  return (
    <>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-6" data-vaul-no-drag>
        <fieldset className="space-y-2">
          <legend className={`${field} mb-1.5`}>Visibilidade</legend>
          {(
            [
              ["public", "Público", "Pode ser encontrado pela comunidade."],
              [
                "private",
                "Privativo",
                "Acessível apenas aos participantes e administradores autorizados.",
              ],
            ] as [Visibility, string, string][]
          ).map(([k, l, h]) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={d.visibility === k}
              onClick={() => setD({ ...d, visibility: k })}
              className={optionCls(d.visibility === k)}
            >
              <Radio on={d.visibility === k} />
              <span>
                <span className="block font-bold">{l}</span>
                <span className="text-muted-foreground">{h}</span>
              </span>
            </button>
          ))}
        </fieldset>
        <fieldset className="space-y-2">
          <legend className={`${field} mb-1.5`}>Forma de participação</legend>
          {(Object.keys(modeLabels) as ParticipationMode[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={d.mode === k}
              onClick={() => setD({ ...d, mode: k })}
              className={optionCls(d.mode === k)}
            >
              <Radio on={d.mode === k} />
              <span>
                <span className="block font-bold">{modeLabels[k]}</span>
                <span className="text-muted-foreground">{modeHelp[k]}</span>
              </span>
            </button>
          ))}
          {d.mode === "open" && d.visibility === "private" && (
            <p className="text-sm text-muted-foreground">
              Em grupos privativos, ninguém entra sozinho: a entrada aberta vale só para grupos
              públicos.
            </p>
          )}
        </fieldset>
        {d.mode === "groups" && (
          <fieldset className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
            <legend className={`${field} mb-1.5`}>Grupos de origem</legend>
            {candidates.map((id) => {
              const allowed = sourceAllowed(store.groups, group.id, id);
              const on = d.sources.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  disabled={!allowed}
                  onClick={() =>
                    setD({
                      ...d,
                      sources: on ? d.sources.filter((s) => s !== id) : [...d.sources, id],
                    })
                  }
                  className={`${optionCls(on)} items-center disabled:opacity-50`}
                >
                  <span
                    aria-hidden
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${on ? "border-primary bg-primary text-selection-mark" : "border-selection-border bg-selection-surface"}`}
                  >
                    {on && <Check className="h-4 w-4" strokeWidth={3} />}
                  </span>
                  <GroupIcon group={store.groups[id]} />
                  <span className="font-bold">
                    {store.groups[id].name}
                    {!allowed && (
                      <span className="block text-xs font-normal text-muted-foreground">
                        Já depende deste grupo
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
            {!valid && <p className="text-sm text-destructive">Escolha pelo menos um grupo.</p>}
          </fieldset>
        )}
      </div>
      <Footer>
        <Button
          type="button"
          className="h-11 w-full rounded-xl font-bold"
          disabled={!changed || !valid}
          onClick={() => setConfirm(true)}
        >
          Salvar alterações
        </Button>
      </Footer>
      <Confirm
        open={confirm}
        title="Aplicar mudança de acesso?"
        action="Aplicar"
        onCancel={() => setConfirm(false)}
        onConfirm={save}
        body={
          <>
            <p>
              {modeHelp[d.mode]}{" "}
              {d.visibility === "private"
                ? "O grupo ficará visível só para participantes e administradores."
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
                Perdem o papel de administrador ou responsável: {names(impact.losingRoles)}.
              </p>
            )}
            <p>Encontros já criados não mudam.</p>
          </>
        }
      />
    </>
  );
}

function GrantsForm({ group, setDirty }: { group: GroupState; setDirty: (d: boolean) => void }) {
  const [d, setD] = useState(group.grants);
  const changed =
    d.assignAdmins !== group.grants.assignAdmins || d.editAccess !== group.grants.editAccess;
  useEffect(() => setDirty(changed), [changed, setDirty]);
  const row = (key: keyof typeof d, title: string, help: string) => (
    <label className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 text-sm">
      <span>
        <span className="block font-bold">{title}</span>
        <span className="text-muted-foreground">{help}</span>
      </span>
      <Switch checked={d[key]} onCheckedChange={(v) => setD({ ...d, [key]: v })} />
    </label>
  );
  return (
    <>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-6" data-vaul-no-drag>
        <p className="text-sm text-muted-foreground">
          Permissões concedidas aos administradores deste grupo. Somente a administração da
          comunidade altera estas opções.
        </p>
        {row(
          "assignAdmins",
          "Escolher administradores",
          "Podem definir outros administradores do grupo.",
        )}
        {row("editAccess", "Alterar acesso", "Podem mudar visibilidade e forma de participação.")}
      </div>
      <Footer>
        <Button
          type="button"
          className="h-11 w-full rounded-xl font-bold"
          disabled={!changed}
          onClick={() => groupStore.patchGroup(group.id, { grants: d })}
        >
          Salvar alterações
        </Button>
      </Footer>
    </>
  );
}
