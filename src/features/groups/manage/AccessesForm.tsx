import { useState } from "react";
import { toast } from "sonner";
import { Plus, ShieldCheck } from "lucide-react";
import { accessKeys, accessModules, implied } from "@/domain/access";
import { waysTo } from "@/domain/entry-ways";
import { effectiveMembers, isAutomatic } from "@/domain/groups";
import { everyoneOf, nameOf } from "@/domain/people";
import { capitalize, listText, sameItems } from "@/domain/text";
import type { AccessKey } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { OptionCard } from "@/components/OptionCard";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import { useAccessTexts } from "@/features/groups/access-texts";
import { ManageForm, type ManageTabProps } from "@/features/groups/manage/ManageForm";
import { groupActions } from "@/store/actions/groups";
import { useApp, useRules, useWords } from "@/store/hooks";

/** What the participants may do in the community, and how far the admins of the group go. */
export function AccessesForm({
  group,
  setDirty,
  onSuggestTeam,
}: ManageTabProps & { onSuggestTeam: () => void }) {
  const { groups, people, settings, entrySetup } = useApp();
  const { modules } = settings;
  const ctx = useRules();
  const w = useWords();
  const texts = useAccessTexts();
  const [d, setD] = useState<AccessKey[]>(group.accesses);
  const [grants, setGrants] = useState(group.grants);
  const [confirm, setConfirm] = useState(false);
  const accessesChanged = !sameItems(d, group.accesses);
  const changed = accessesChanged || JSON.stringify(grants) !== JSON.stringify(group.grants);

  const members = effectiveMembers(groups, group.id, everyoneOf(people));
  const included = new Set(d.flatMap((key) => implied[key] ?? []));
  // What was already given stays in view, to be taken back.
  const offered = accessKeys.filter(
    (key) => group.accesses.includes(key) || accessModules[key]?.every((m) => modules[m]) !== false,
  );
  const added = d.filter((key) => !group.accesses.includes(key));
  const removed = group.accesses.filter((key) => !d.includes(key));
  const becomesManaged = d.length > 0 && group.mode !== "managed";

  // Groups and links that bring people here without anyone choosing each one.
  const arrivals = [
    ...waysTo(entrySetup, group.id).map((way) => `pelo link “${way.name}”`),
    ...Object.values(groups)
      .filter((g) => !g.archived && g.stay?.next === group.id)
      .map((g) => `de ${g.name}`),
  ];

  const save = () => {
    groupActions.saveAccesses(group.id, d, grants);
    setConfirm(false);
    toast("Alterações salvas");
  };

  return (
    <>
      <ManageForm
        changed={changed}
        setDirty={setDirty}
        onSave={() => (accessesChanged ? setConfirm(true) : save())}
      >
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
          {offered.map((key) => {
            const automatic = included.has(key) && !d.includes(key);
            const mine = ctx.mine.has(key);
            const { verb, help } = texts[key];
            return (
              <OptionCard
                key={key}
                multiple
                on={d.includes(key) || automatic}
                disabled={automatic || (!mine && !d.includes(key))}
                title={capitalize(verb)}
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
            Já podem mudar{" "}
            {modules.events
              ? `o perfil, as pessoas e ${w.o}s ${w.many} do grupo`
              : "o perfil e as pessoas do grupo"}
            . Além disso:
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
      </ManageForm>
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
                {arrivals.length > 0 && (
                  <p className="font-semibold text-foreground">
                    Também passa a valer para quem chegar {listText(arrivals)}.
                  </p>
                )}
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
                {isAutomatic(group.mode) &&
                  " Quem participa hoje continua, mas as pessoas novas deixam de entrar automaticamente."}
              </p>
            )}
          </>
        }
      />
    </>
  );
}
