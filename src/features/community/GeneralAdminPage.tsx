import { useState } from "react";
import { toast } from "sonner";
import { permissionsFor } from "@/domain/permissions";
import { contactsOf, findPerson, nameOf } from "@/domain/people";
import { listText, sameItems } from "@/domain/text";
import { COMMUNITY, type EventContact } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Button } from "@/components/ui/button";
import { PeoplePicker } from "@/features/people/PeoplePicker";
import { PersonRow } from "@/features/people/PersonRow";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { groupActions } from "@/store/actions/groups";
import { useApp, useRules } from "@/store/hooks";

const parent = "/comunidade/geral";

/** Who has every access. Inside, they are the admins of the group that gathers everyone. */
export function GeneralAdminPage() {
  const allowed = permissionsFor(useRules(), COMMUNITY).assignAdmins;
  return (
    <PageGate parent={parent} title="Administração geral" allowed={allowed}>
      <GeneralAdmin />
    </PageGate>
  );
}

function GeneralAdmin() {
  const goBack = useGoBack(parent);
  const { groups, people } = useApp();
  const saved = groups[COMMUNITY]!.admins;
  const [list, setList] = useState(saved);
  /** People marked in the picker; null while it is closed. */
  const [picked, setPicked] = useState<EventContact[] | null>(null);
  const [confirming, setConfirming] = useState(false);
  const names = (ids: string[]) => listText(ids.map((id) => nameOf(people, id)));
  const entering = list.filter((id) => !saved.includes(id));
  const leaving = saved.filter((id) => !list.includes(id));
  return (
    <>
      <FormPage
        parent={parent}
        title="Administração geral"
        description="Quem está aqui tem todos os acessos da comunidade."
        dirty={!sameItems(list, saved)}
        valid={list.length > 0}
        submitLabel="Salvar"
        {...(!list.length && { error: "Precisa haver pelo menos uma pessoa." })}
        onSubmit={() => setConfirming(true)}
        inner={
          picked && (
            <PeoplePicker
              title="Administração geral"
              selected={picked}
              onChange={setPicked}
              backLabel="Voltar"
              onBack={() => setPicked(null)}
              onDone={() => {
                setList(picked.flatMap((c) => c.personId ?? []));
                setPicked(null);
              }}
            />
          )
        }
      >
        <div className="-mx-2">
          {list.map((id) => {
            const person = findPerson(people, id);
            return person && <PersonRow key={id} person={person} />;
          })}
        </div>
        <Button
          type="button"
          variant="secondary"
          className="h-11 w-full rounded-xl font-bold"
          onClick={() => setPicked(contactsOf(people, list))}
        >
          Escolher pessoas
        </Button>
      </FormPage>
      <Confirm
        open={confirming}
        title="Mudar a administração geral?"
        action="Mudar"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          groupActions.saveRole(COMMUNITY, "admins", list);
          toast("Alterações salvas");
          goBack({ saved: true });
        }}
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
