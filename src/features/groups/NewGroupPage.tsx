import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { isAutomatic, type Participation } from "@/domain/groups";
import { newId } from "@/domain/ids";
import { findPerson, toContact } from "@/domain/people";
import { COMMUNITY, type GroupId, type GroupState } from "@/domain/types";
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
import { groupActions } from "@/store/actions/groups";
import { useApp, useRules } from "@/store/hooks";

/** A new group starts as a simple one: accesses are given later, on purpose. */
export function NewGroupPage({
  teamOf,
}: {
  /** Group for which a separate team is being created ("Equipe de …"). */
  teamOf?: GroupId | undefined;
}) {
  const { groups } = useApp();
  const allowed = useRules().mine.has("manage_groups");
  const team = teamOf ? groups[teamOf] : undefined;
  return (
    <PageGate parent="/comunidade" title="Criar grupo" allowed={allowed}>
      <NewGroup {...(team && { start: teamStart(team) })} />
    </PageGate>
  );
}

type Start = Partial<Pick<GroupState, "name" | "description" | "visibility" | "mode">>;

const teamStart = (group: GroupState): Start => ({
  name: `Equipe de ${group.name}`,
  visibility: "private",
  mode: "managed",
});

function NewGroup({ start = {} }: { start?: Start }) {
  const navigate = useNavigate();
  const { groups, people, viewer } = useApp();
  const community = groups[COMMUNITY]!;
  const [id] = useState(() => newId("grupo"));
  const [initial] = useState(() => ({
    info: {
      name: start.name ?? "",
      description: start.description ?? "",
      icon: { kind: "icon", name: "users-three" },
      color: "coral",
      whatsapp: "",
    } as GroupInfo,
    participation: {
      visibility: start.visibility ?? "public",
      mode: start.mode ?? "open",
      sources: [],
    } as Participation,
    // Whoever creates it can take care of it, even without being a general admin.
    admins: [...new Set([...community.admins, viewer])],
    join: true,
  }));
  const [d, setD] = useState(initial);
  const [picking, setPicking] = useState(false);
  const admins = d.admins.flatMap((a) => findPerson(people, a) ?? []);
  const manual = !isAutomatic(d.participation.mode);

  return (
    <FormPage
      parent="/comunidade"
      title="Criar grupo"
      dirty={JSON.stringify(d) !== JSON.stringify(initial)}
      fresh={Boolean(start.name)}
      valid={infoIsValid(d.info) && participationIsValid(d.participation) && d.admins.length > 0}
      submitLabel="Criar grupo"
      onSubmit={() => {
        groupActions.create({
          id,
          ...readGroupInfo(d.info),
          ...d.participation,
          members: manual && d.join ? [viewer] : [],
          admins: d.admins,
          responsibles: [],
          grants: { assignAdmins: false, editAccess: true },
          accesses: [],
          controls: { ...community.controls },
        });
        toast("Grupo criado");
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
