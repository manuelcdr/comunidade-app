import { useEffect, useState } from "react";
import { toast } from "sonner";
import { effectiveMembers } from "@/domain/groups";
import { contactsOf, everyoneOf, findPerson, nameOf } from "@/domain/people";
import { listText, sameItems } from "@/domain/text";
import { COMMUNITY, type EventContact } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { ErrorText } from "@/components/ErrorText";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import type { PeopleTabProps } from "@/features/groups/people/PeopleView";
import { PeoplePicker } from "@/features/people/PeoplePicker";
import { PersonRow } from "@/features/people/PersonRow";
import { groupActions } from "@/store/actions/groups";
import { useApp, useWords } from "@/store/hooks";

export type Role = "admins" | "responsibles";

/** Who administers the group in the app, or who represents it in real life. */
export function RoleTab({
  group,
  perms,
  role,
  setDirty,
  onPicking,
}: PeopleTabProps & { role: Role; setDirty: (dirty: boolean) => void }) {
  const { groups, people } = useApp();
  const w = useWords();
  const admins = role === "admins";
  /** Admins of the group of everyone are the general administration. */
  const general = admins && group.id === COMMUNITY;
  const members = effectiveMembers(groups, group.id, everyoneOf(people));
  const saved = group[role];
  const [draft, setDraft] = useState<string[] | null>(null);
  /** People marked in the picker; null while it is closed. */
  const [picked, setPicked] = useState<EventContact[] | null>(null);
  const [confirming, setConfirming] = useState(false);
  const list = draft ?? saved;
  const canEdit = admins ? perms.assignAdmins : perms.editResponsibles;
  const changed = draft !== null && !sameItems(draft, saved);
  const empty = general && list.length === 0;
  useEffect(() => setDirty(changed), [changed, setDirty]);

  const names = (ids: string[]) => listText(ids.map((id) => nameOf(people, id)));
  const pick = (value: EventContact[] | null) => {
    setPicked(value);
    onPicking(value !== null);
  };
  const save = () => {
    groupActions.saveRole(group.id, role, list);
    setDraft(null);
    setConfirming(false);
    toast("Alterações salvas");
  };

  if (picked)
    return (
      <PeoplePicker
        title={
          general
            ? "Administração geral"
            : admins
              ? "Administradores do grupo"
              : "Responsáveis pelo grupo"
        }
        subtitle={group.name}
        // Admins only need to be registered; responsibles must participate.
        people={people.filter((p) => p.active && (admins || members.includes(p.personId)))}
        selected={picked}
        onChange={setPicked}
        backLabel="Voltar"
        emptyText="O grupo ainda não tem participantes."
        onBack={() => pick(null)}
        onDone={() => {
          setDraft(picked.flatMap((c) => c.personId ?? []));
          pick(null);
        }}
      />
    );

  const entering = list.filter((id) => !saved.includes(id));
  const leaving = saved.filter((id) => !list.includes(id));
  return (
    <>
      <p className="shrink-0 px-5 pb-2 text-sm text-muted-foreground">
        {!admins
          ? `Referências do grupo na vida real. São sugeridos como organizadores de nov${w.o}s ${w.many}.`
          : general
            ? "Têm todos os acessos da comunidade. Sempre precisa haver pelo menos uma pessoa."
            : `Cuidam do grupo no app e criam ${w.many} para ele. Não precisam participar.`}
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3" data-vaul-no-drag>
        {list.length === 0 && (
          <p role="status" className="p-3 text-sm text-muted-foreground">
            Ninguém neste papel ainda.
          </p>
        )}
        {list.map((id) => {
          const person = findPerson(people, id);
          return (
            person && (
              <PersonRow
                key={id}
                person={person}
                reference={!admins}
                detail={admins && !members.includes(id) && "Administra sem participar"}
              />
            )
          );
        })}
      </div>
      {canEdit && (
        <SheetFooter>
          {empty && (
            <ErrorText className="pb-3">
              Escolha pelo menos uma pessoa para a administração geral.
            </ErrorText>
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              className="h-11 flex-1 rounded-xl font-bold"
              onClick={() => pick(contactsOf(people, list))}
            >
              Alterar
            </Button>
            {changed && (
              <Button
                type="button"
                className="h-11 flex-1 rounded-xl font-bold"
                disabled={empty}
                onClick={() => (general ? setConfirming(true) : save())}
              >
                Salvar
              </Button>
            )}
          </div>
        </SheetFooter>
      )}
      <Confirm
        open={confirming}
        title="Mudar a administração geral?"
        action="Mudar"
        onCancel={() => setConfirming(false)}
        onConfirm={save}
        body={
          <>
            {entering.length > 0 && (
              <p>
                Passam a ter todos os acessos:{" "}
                <strong className="text-foreground">{names(entering)}</strong>.
              </p>
            )}
            {leaving.length > 0 && (
              <p>
                Deixam a administração geral:{" "}
                <strong className="text-foreground">{names(leaving)}</strong>.
              </p>
            )}
          </>
        }
      />
    </>
  );
}
