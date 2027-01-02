import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { currentWays } from "@/domain/entry-ways";
import { isAutomatic, newGroup, type Participation } from "@/domain/groups";
import { newId } from "@/domain/ids";
import { findPerson, toContact } from "@/domain/people";
import { COMMUNITY, type EntryWay, type GroupId, type WayId } from "@/domain/types";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import {
  infoIsValid,
  participationIsValid,
  readGroupInfo,
  type GroupInfo,
} from "@/features/groups/group-form";
import { GroupInfoFields } from "@/features/groups/GroupInfoFields";
import { ParticipationFields } from "@/features/groups/ParticipationFields";
import { PeoplePicker } from "@/features/people/PeoplePicker";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { setupActions } from "@/store/actions/entry";
import { groupActions } from "@/store/actions/groups";
import { useApp, useRules } from "@/store/hooks";

/** A new group starts as a simple one: accesses are given later, on purpose. */
export function NewGroupPage({
  teamOf,
  arrivalOf,
}: {
  /** Group for which a separate team is being created ("Equipe de …"). */
  teamOf?: GroupId | undefined;
  /** Way in whose people will enter the new group. */
  arrivalOf?: WayId | undefined;
}) {
  const { groups, entrySetup } = useApp();
  const ctx = useRules();
  const team = teamOf ? groups[teamOf] : undefined;
  const way = ctx.mine.has("manage_community")
    ? currentWays(entrySetup).find((w) => w.id === arrivalOf)
    : undefined;
  const parent = way ? `/comunidade/acolhimento/configurar/${way.id}` : "/comunidade";
  return (
    <PageGate parent={parent} title="Criar grupo" allowed={ctx.mine.has("manage_groups")}>
      <NewGroup
        parent={parent}
        way={way}
        start={
          way
            ? { ...closed, hidesMembers: true, apart: true }
            : team
              ? { ...closed, name: `Equipe de ${team.name}` }
              : {}
        }
      />
    </PageGate>
  );
}

type Start = Partial<Participation> & { name?: string };

const closed: Start = { visibility: "private", mode: "managed" };

function NewGroup({
  parent,
  way,
  start,
}: {
  parent: string;
  way: EntryWay | undefined;
  start: Start;
}) {
  const navigate = useNavigate();
  const goBack = useGoBack(parent);
  const { groups, people, viewer } = useApp();
  const { name = "", ...participation } = start;
  const community = groups[COMMUNITY]!;
  const [id] = useState(() => newId("grupo"));
  const [initial] = useState(() => ({
    info: {
      name,
      description: "",
      icon: { kind: "icon", name: "users-three" },
      color: "coral",
      whatsapp: "",
    } as GroupInfo,
    participation: {
      visibility: "public",
      mode: "open",
      sources: [],
      ...participation,
    } as Participation,
    // Whoever creates it can take care of it, even without being a general admin.
    admins: [...new Set([...community.admins, viewer])],
    join: !way,
  }));
  const [d, setD] = useState(initial);
  const [picking, setPicking] = useState(false);
  const admins = d.admins.flatMap((a) => findPerson(people, a) ?? []);
  const manual = !isAutomatic(d.participation.mode);

  return (
    <FormPage
      parent={parent}
      title="Criar grupo"
      {...(way && { description: `Quem entrar por “${way.name}” começa neste grupo.` })}
      dirty={JSON.stringify(d) !== JSON.stringify(initial)}
      fresh={Boolean(name)}
      valid={infoIsValid(d.info) && participationIsValid(d.participation) && d.admins.length > 0}
      submitLabel="Criar grupo"
      onSubmit={() => {
        groupActions.create(
          newGroup({
            id,
            ...readGroupInfo(d.info),
            ...d.participation,
            admins: d.admins,
            controls: { ...community.controls },
          }),
          manual && d.join ? [viewer] : [],
        );
        toast("Grupo criado");
        if (way) {
          setupActions.saveWay({ ...way, group: id });
          return goBack({ saved: true });
        }
        // Takes the place of the form, so that going back does not open it again.
        void navigate({
          to: "/comunidade/grupos/$grupo",
          params: { grupo: id },
          replace: true,
          ignoreBlocker: true,
        });
      }}
      inner={
        picking ? (
          <PeoplePicker
            title="Administradores do grupo"
            subtitle={d.info.name || "Novo grupo"}
            selected={admins.map(toContact)}
            onChange={(list) =>
              setD((c) => ({ ...c, admins: list.flatMap((p) => p.personId ?? []) }))
            }
            onDone={() => setPicking(false)}
          />
        ) : undefined
      }
    >
      <GroupInfoFields value={d.info} onChange={(info) => setD({ ...d, info })} />
      <ParticipationFields
        id={id}
        groups={groups}
        value={d.participation}
        onChange={(participation) => setD({ ...d, participation })}
      />
      {manual && (
        <SwitchRow
          title="Eu participo deste grupo"
          checked={d.join}
          onChange={(join) => setD({ ...d, join })}
        />
      )}
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-bold">Administradores</h3>
          <p className="text-sm text-muted-foreground">
            Cuidam do grupo no app. Não precisam participar dele.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {admins.map((p) => (
            <span
              key={p.personId}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-secondary py-1 pl-1 pr-3 text-sm text-secondary-foreground"
            >
              <PersonAvatar person={p} size="xs" className={p.photo ? "" : "bg-card"} />
              <span className="truncate">{p.name}</span>
            </span>
          ))}
        </div>
        {!admins.length && (
          <p className="text-sm text-destructive">Escolha pelo menos uma pessoa.</p>
        )}
        <Button
          type="button"
          variant="secondary"
          className="h-11 w-full rounded-xl"
          onClick={() => setPicking(true)}
        >
          <UserPlus aria-hidden className="h-4 w-4" />
          Alterar administradores
        </Button>
      </section>
    </FormPage>
  );
}
