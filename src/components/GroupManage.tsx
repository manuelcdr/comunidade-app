import { useEffect, useState } from "react";
import { Archive, Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { COMMUNITY } from "@/data/community";
import { ControlsFields } from "@/components/ControlsFields";
import {
  GroupInfoFields,
  infoIsValid,
  modeHelp,
  ParticipationFields,
  participationIsValid,
  type GroupInfo,
} from "@/components/GroupFields";
import { Confirm, OptionCard, SheetFooter, SwitchRow, Tabs } from "@/components/sheet-parts";
import { Button } from "@/components/ui/button";
import { appStore, everyoneOf, nameOf, useApp, useRules, useWords } from "@/lib/app-store";
import { accessTexts, listText } from "@/lib/group-presentation";
import {
  accessImpact,
  accessKeys,
  applyAccess,
  applyAccesses,
  dependents,
  effectiveMembers,
  implied,
  type AccessChange,
  type AccessKey,
  type GroupPermissions,
  type GroupState,
} from "@/lib/group-rules";

type ManageTab = "info" | "participation" | "controls" | "accesses";
interface FormProps {
  group: GroupState;
  setDirty: (dirty: boolean) => void;
}

const sameSet = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();
const body = "min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-6";

export function ManageView({
  group,
  perms,
  setDirty,
  guard,
  onSuggestTeam,
}: FormProps & {
  perms: GroupPermissions;
  guard: (next: () => void) => void;
  onSuggestTeam: () => void;
}) {
  const w = useWords();
  const tabs = (
    [
      ["info", "Perfil", perms.editProfile],
      ["participation", "Participação", perms.editAccess],
      // The defaults of the whole community live in "Configurar a comunidade".
      ["controls", w.Many, perms.editControls && group.id !== COMMUNITY],
      ["accesses", "Acessos", perms.manageAccesses],
    ] as [ManageTab, string, boolean][]
  )
    .filter((t) => t[2])
    .map(([key, label]) => [key, label] as [ManageTab, string]);
  const [tab, setTab] = useState<ManageTab>(tabs[0]?.[0] ?? "info");
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Tabs tabs={tabs} value={tab} onChange={(t) => guard(() => setTab(t))} />
      {tab === "info" && (
        <InfoForm group={group} setDirty={setDirty} canArchive={perms.manageAccesses} />
      )}
      {tab === "participation" && <ParticipationForm group={group} setDirty={setDirty} />}
      {tab === "controls" && <ControlsForm group={group} setDirty={setDirty} />}
      {tab === "accesses" && (
        <AccessesForm group={group} setDirty={setDirty} onSuggestTeam={onSuggestTeam} />
      )}
    </div>
  );
}

function SaveFooter({ enabled, onSave }: { enabled: boolean; onSave: () => void }) {
  return (
    <SheetFooter>
      <Button
        type="button"
        className="h-11 w-full rounded-xl font-bold"
        disabled={!enabled}
        onClick={onSave}
      >
        Salvar alterações
      </Button>
    </SheetFooter>
  );
}

const saved = () => toast("Alterações salvas");

function InfoForm({ group, setDirty, canArchive }: FormProps & { canArchive: boolean }) {
  const { groups } = useApp();
  const w = useWords();
  const initial: GroupInfo = {
    name: group.name,
    description: group.description,
    icon: group.icon,
    color: group.color,
    whatsapp: group.whatsapp ?? "",
  };
  const [d, setD] = useState(initial);
  const [archiving, setArchiving] = useState(false);
  const changed = JSON.stringify(d) !== JSON.stringify(initial);
  useEffect(() => setDirty(changed), [changed, setDirty]);
  const fed = dependents(groups, group.id);
  return (
    <>
      <div className={body} data-vaul-no-drag>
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
      </div>
      <SaveFooter
        enabled={changed && infoIsValid(d)}
        onSave={() => {
          appStore.patchGroup(group.id, {
            name: d.name.trim(),
            description: d.description.trim(),
            icon: d.icon,
            color: d.color,
            whatsapp: d.whatsapp.trim() || undefined,
          });
          saved();
        }}
      />
      <Confirm
        open={archiving}
        title={`Arquivar ${group.name}?`}
        action="Arquivar"
        danger
        onCancel={() => setArchiving(false)}
        body={
          <>
            <p>
              O grupo sai das listas, não recebe nov{w.o}s {w.many} e deixa de dar acessos. {w.O}s{" "}
              {w.many} já marcad{w.o}s continuam. Dá para reativar depois.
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
          appStore.patchGroup(group.id, { archived: true });
          setArchiving(false);
          toast("Grupo arquivado");
        }}
      />
    </>
  );
}

function ParticipationForm({ group, setDirty }: FormProps) {
  const { groups, people } = useApp();
  const w = useWords();
  const everyone = everyoneOf(people);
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
  const impact = accessImpact(groups, group.id, d, everyone);
  const names = (ids: string[]) => listText(ids.map((id) => nameOf(people, id)));
  return (
    <>
      <div className={body} data-vaul-no-drag>
        <ParticipationFields
          id={group.id}
          groups={groups}
          value={d}
          powered={group.accesses.length > 0}
          onChange={setD}
        />
      </div>
      <SaveFooter enabled={changed && participationIsValid(d)} onSave={() => setConfirm(true)} />
      <Confirm
        open={confirm}
        title="Mudar a participação?"
        action="Mudar"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          appStore.setGroups((all, now) => applyAccess(all, group.id, d, now));
          setConfirm(false);
          saved();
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
            <p>
              Quem já confirmou presença em {w.um} {w.one} continua confirmado.
            </p>
          </>
        }
      />
    </>
  );
}

function ControlsForm({ group, setDirty }: FormProps) {
  const { settings } = useApp();
  const w = useWords();
  const [d, setD] = useState(group.controls);
  const changed = JSON.stringify(d) !== JSON.stringify(group.controls);
  useEffect(() => setDirty(changed), [changed, setDirty]);
  return (
    <>
      <div className={body} data-vaul-no-drag>
        <p className="text-sm text-muted-foreground">
          Cada {w.novo} {w.one} deste grupo já começa assim, e pode ser mudad{w.o} na hora de criar.{" "}
          {w.O}s {w.many} que já existem não mudam.
        </p>
        <ControlsFields value={d} onChange={setD} modules={settings.modules} />
      </div>
      <SaveFooter
        enabled={changed}
        onSave={() => {
          appStore.patchGroup(group.id, { controls: d });
          saved();
        }}
      />
    </>
  );
}

function AccessesForm({
  group,
  setDirty,
  onSuggestTeam,
}: FormProps & { onSuggestTeam: () => void }) {
  const { groups, people } = useApp();
  const ctx = useRules();
  const w = useWords();
  const texts = accessTexts(w);
  const [d, setD] = useState<AccessKey[]>(group.accesses);
  const [grants, setGrants] = useState(group.grants);
  const [confirm, setConfirm] = useState(false);
  const accessesChanged = !sameSet(d, group.accesses);
  const changed = accessesChanged || JSON.stringify(grants) !== JSON.stringify(group.grants);
  useEffect(() => setDirty(changed), [changed, setDirty]);

  const members = effectiveMembers(groups, group.id, everyoneOf(people));
  const included = new Set(d.flatMap((key) => implied[key] ?? []));
  const added = d.filter((key) => !group.accesses.includes(key));
  const removed = group.accesses.filter((key) => !d.includes(key));
  const becomesManaged = d.length > 0 && group.mode !== "managed";

  const save = () => {
    appStore.setGroups((all, everyone) => {
      const next = applyAccesses(all, group.id, d, everyone);
      return { ...next, [group.id]: { ...next[group.id]!, grants } };
    });
    setConfirm(false);
    saved();
  };

  return (
    <>
      <div className={body} data-vaul-no-drag>
        <fieldset className="space-y-2">
          <legend className="font-display text-lg font-semibold">O que este grupo pode</legend>
          <p className="pb-1 text-sm text-muted-foreground">
            Todos os participantes recebem o que estiver marcado. Se nada estiver marcado, o grupo
            só reúne pessoas.
          </p>
          {group.mode !== "managed" && (
            <div className="space-y-2 rounded-xl bg-secondary p-3 text-sm">
              <p>
                Ao dar um acesso, a participação deste grupo passa a ser gerenciada. Para manter o
                grupo como está, crie uma equipe separada só para quem precisa do acesso.
              </p>
              <Button
                type="button"
                variant="ghost"
                className="h-auto min-h-11 whitespace-normal rounded-xl bg-card px-3 text-left font-bold hover:bg-card/70"
                onClick={onSuggestTeam}
              >
                <Plus aria-hidden className="h-4 w-4" />
                Criar “Equipe de {group.name}”
              </Button>
            </div>
          )}
          {accessKeys.map((key) => {
            const automatic = included.has(key) && !d.includes(key);
            const mine = ctx.mine.has(key);
            const { verb, help } = texts[key];
            return (
              <OptionCard
                key={key}
                multiple
                on={d.includes(key) || automatic}
                disabled={automatic || (!mine && !d.includes(key))}
                title={verb.charAt(0).toUpperCase() + verb.slice(1)}
                help={
                  automatic
                    ? "Já vem junto com outro acesso marcado."
                    : mine
                      ? help
                      : "Você não tem este acesso, então não pode dar."
                }
                onSelect={() => setD(d.includes(key) ? d.filter((k) => k !== key) : [...d, key])}
              />
            );
          })}
        </fieldset>
        <section className="space-y-2">
          <h3 className="font-display text-lg font-semibold">Administradores deste grupo</h3>
          <p className="pb-1 text-sm text-muted-foreground">
            Já podem mudar o perfil, as pessoas e {w.o}s {w.many} do grupo. Além disso:
          </p>
          <SwitchRow
            title="Escolher outros administradores"
            checked={grants.assignAdmins}
            onChange={(assignAdmins) => setGrants({ ...grants, assignAdmins })}
          />
          <SwitchRow
            title="Mudar visibilidade e participação"
            help={d.length ? "Não vale enquanto o grupo dá acessos." : undefined}
            checked={grants.editAccess}
            onChange={(editAccess) => setGrants({ ...grants, editAccess })}
          />
        </section>
      </div>
      <SaveFooter enabled={changed} onSave={() => (accessesChanged ? setConfirm(true) : save())} />
      <Confirm
        open={confirm}
        title={added.length ? "Dar estes acessos?" : "Retirar estes acessos?"}
        action={added.length ? "Dar acessos" : "Retirar"}
        onCancel={() => setConfirm(false)}
        onConfirm={save}
        body={
          <>
            {added.length > 0 && (
              <>
                <p className="font-semibold text-foreground">Passa a ser possível:</p>
                <ul className="list-disc space-y-1 pl-5">
                  {added.map((key) => (
                    <li key={key}>{texts[key].verb}</li>
                  ))}
                </ul>
                <p>
                  {members.length ? (
                    <>
                      Vale para {members.length === 1 ? "" : `${members.length} pessoas: `}
                      {listText(members.map((id) => nameOf(people, id)))}.
                    </>
                  ) : (
                    "O grupo ainda não tem participantes."
                  )}
                </p>
              </>
            )}
            {removed.length > 0 && (
              <p>
                {added.length ? "E deixam" : "As pessoas deste grupo deixam"} de poder{" "}
                {listText(removed.map((key) => texts[key].verb))}, a não ser que outro grupo dê o
                mesmo acesso.
              </p>
            )}
            {becomesManaged && (
              <p className="flex gap-2 font-semibold text-foreground">
                <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />A participação passa
                a ser gerenciada: ninguém entra sozinho.
              </p>
            )}
          </>
        }
      />
    </>
  );
}
