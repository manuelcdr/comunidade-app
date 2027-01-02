import { useEffect, useState } from "react";
import { toast } from "sonner";
import { effectiveMembers } from "@/domain/groups";
import { contactsOf, everyoneOf, findPerson } from "@/domain/people";
import { sameItems } from "@/domain/text";
import type { EventContact } from "@/domain/types";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import type { PeopleTabProps } from "@/features/groups/people/GroupPeoplePage";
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
  const { groups, people, settings } = useApp();
  const { events } = settings.modules;
  const w = useWords();
  const admins = role === "admins";
  const members = effectiveMembers(groups, group.id, everyoneOf(people));
  const saved = group[role];
  const [draft, setDraft] = useState<string[] | null>(null);
  /** People marked in the picker; null while it is closed. */
  const [picked, setPicked] = useState<EventContact[] | null>(null);
  const list = draft ?? saved;
  const canEdit = admins ? perms.assignAdmins : perms.editResponsibles;
  const changed = draft !== null && !sameItems(draft, saved);
  useEffect(() => setDirty(changed), [changed, setDirty]);

  const pick = (value: EventContact[] | null) => {
    setPicked(value);
    onPicking(value !== null);
  };
  const save = () => {
    groupActions.saveRole(group.id, role, list);
    setDraft(null);
    toast("Alterações salvas");
  };

  if (picked)
    return (
      <PeoplePicker
        title={admins ? "Administradores do grupo" : "Responsáveis pelo grupo"}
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

  return (
    <>
      <p className="px-5 pb-2 pt-4 text-sm text-muted-foreground">
        {!admins
          ? `Referências do grupo na vida real.${events ? ` São sugeridos como organizadores de nov${w.o}s ${w.many}.` : ""}`
          : `Cuidam do grupo no app${events ? ` e criam ${w.many} para ele` : ""}. Não precisam participar.`}
      </p>
      <div className="flex-1 px-3 pb-8">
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
              <Button type="button" className="h-11 flex-1 rounded-xl font-bold" onClick={save}>
                Salvar
              </Button>
            )}
          </div>
        </SheetFooter>
      )}
    </>
  );
}
