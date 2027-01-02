import { useState } from "react";
import { UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import {
  alsoLeaves,
  effectiveMembers,
  isAutomatic,
  leftOutOf,
  sourceNames,
  sourceNamesOf,
} from "@/domain/groups";
import { everyoneOf, nameOf, searchPeople } from "@/domain/people";
import { byName, listText } from "@/domain/text";
import { permissionsFor } from "@/domain/permissions";
import type { EventContact } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { SearchField } from "@/components/SearchField";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { useAccessTexts } from "@/features/groups/access-texts";
import { stayLeft, stayRule } from "@/features/groups/stay-texts";
import type { PeopleTabProps } from "@/features/groups/people/GroupPeoplePage";
import { PeoplePicker } from "@/features/people/PeoplePicker";
import { PersonRow } from "@/features/people/PersonRow";
import { groupActions } from "@/store/actions/groups";
import { useApp, useRules, useWords } from "@/store/hooks";

/** Who takes part. In a group with accesses, including someone first tells what they will be able to do. */
export function ParticipantsTab({ group, perms, onPicking }: PeopleTabProps) {
  const { groups, people, events, now } = useApp();
  const w = useWords();
  const ctx = useRules();
  const texts = useAccessTexts();
  const automatic = isAutomatic(group.mode);
  const powered = group.accesses.length > 0;
  const members = effectiveMembers(groups, group.id, everyoneOf(people));
  const [search, setSearch] = useState("");
  /** People marked in the picker; null while it is closed. */
  const [picked, setPicked] = useState<EventContact[] | null>(null);
  const [adding, setAdding] = useState<string[] | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  const names = (ids: string[]) => listText(ids.map((id) => nameOf(people, id)));
  const pick = (list: EventContact[] | null) => {
    setPicked(list);
    onPicking(list !== null);
  };
  const add = (ids: string[]) => {
    groupActions.addMembers(group.id, ids);
    toast(ids.length === 1 ? `${names(ids)} entrou no grupo` : "Participantes incluídos");
  };

  if (picked)
    return (
      <PeoplePicker
        title="Adicionar participantes"
        subtitle={group.name}
        people={people.filter((p) => p.active && !members.includes(p.personId))}
        selected={picked}
        onChange={setPicked}
        backLabel="Voltar"
        emptyText="Todas as pessoas já participam."
        onBack={() => pick(null)}
        onDone={() => {
          const ids = picked.flatMap((c) => c.personId ?? []);
          if (ids.length && powered) setAdding(ids);
          else if (ids.length) add(ids);
          pick(null);
        }}
      />
    );

  const found = (ids: string[]) =>
    searchPeople(
      people.filter((p) => ids.includes(p.personId)),
      search,
    ).sort(byName);
  const list = found(members);
  const stay = perms.manager ? stayRule(group, groups, w) : null;
  const outside = perms.editParticipants ? found(leftOutOf(groups, group.id, ctx.everyone)) : [];
  // A group this person cannot see is not given away by the warning.
  const together = removing
    ? alsoLeaves(groups, group.id, removing, ctx.everyone).filter(
        (g) => permissionsFor(ctx, g.id).canSee,
      )
    : [];
  return (
    <>
      <div className="px-5 pb-3 pt-4">
        <SearchField
          label="Buscar participante"
          hint="Buscar por nome"
          value={search}
          onChange={setSearch}
        />
        {stay && <p className="mt-2 text-sm text-muted-foreground">{stay}</p>}
        {automatic && (
          <p className="mt-2 text-sm text-muted-foreground">
            Participação automática:{" "}
            {group.mode === "all"
              ? "todas as pessoas da comunidade"
              : `pessoas de ${sourceNames(groups, group)}`}
            .
          </p>
        )}
      </div>
      <div className="flex-1 px-3 pb-8">
        {list.length === 0 && (
          <p role="status" className="p-3 text-sm text-muted-foreground">
            {search ? "Nenhuma pessoa encontrada." : "Nenhum participante ainda."}
          </p>
        )}
        {list.map((person) => (
          <div key={person.personId} className="flex items-center gap-2">
            <PersonRow
              person={person}
              detail={perms.manager && stayLeft(group, person.personId, events, w, now)}
            />
            {perms.editParticipants && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-11 w-11 shrink-0 rounded-full text-muted-foreground"
                aria-label={`Remover ${nameOf(people, person.personId)}`}
                onClick={() => setRemoving(person.personId)}
              >
                <X aria-hidden className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
        {outside.length > 0 && (
          <section className="mt-4 border-t border-border pt-4">
            <h3 className="px-2 text-sm font-bold">Ficaram de fora</h3>
            <p className="px-2 text-xs text-muted-foreground">
              Foram removidas daqui, mas continuam em um grupo de origem.
            </p>
            {outside.map((person) => (
              <div key={person.personId} className="mt-1 flex items-center gap-2">
                <PersonRow
                  person={person}
                  chevron={false}
                  detail={sourceNamesOf(groups, group, person.personId, ctx.everyone)}
                />
                <Button
                  type="button"
                  variant="secondary"
                  className="h-11 shrink-0 rounded-xl px-3 font-bold"
                  aria-label={`Trazer ${nameOf(people, person.personId)} de volta`}
                  onClick={() => {
                    groupActions.addMembers(group.id, [person.personId]);
                    toast(`${nameOf(people, person.personId)} voltou ao grupo`);
                  }}
                >
                  Trazer de volta
                </Button>
              </div>
            ))}
          </section>
        )}
      </div>
      {perms.editParticipants && !automatic && (
        <SheetFooter>
          <Button
            type="button"
            variant="secondary"
            className="h-11 w-full rounded-xl font-bold"
            onClick={() => pick([])}
          >
            <UserPlus aria-hidden className="h-4 w-4" />
            Adicionar participantes
          </Button>
        </SheetFooter>
      )}
      {powered && perms.manager && !perms.editParticipants && (
        <p className="shrink-0 px-5 pb-6 pt-3 text-sm text-muted-foreground">
          Só a administração da comunidade muda os participantes deste grupo.
        </p>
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
            {automatic && removing && (
              <p className="font-semibold text-foreground">
                A participação aqui é automática, por{" "}
                {sourceNamesOf(groups, group, removing, ctx.everyone)}. Mesmo continuando lá, a
                pessoa fica fora deste grupo até alguém trazer de volta.
              </p>
            )}
            {together.length > 0 && (
              <p className="font-semibold text-foreground">
                Também sai de {listText(together.map((g) => g.name))}, que{" "}
                {together.length === 1 ? "recebe" : "recebem"} automaticamente as pessoas daqui.
              </p>
            )}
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
          groupActions.removeMember(group.id, removing!);
          setRemoving(null);
          toast("Participante removido");
        }}
      />
    </>
  );
}
