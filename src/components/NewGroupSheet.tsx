import { useState } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { COMMUNITY } from "@/data/community";
import {
  GroupInfoFields,
  infoIsValid,
  ParticipationFields,
  participationIsValid,
  type GroupInfo,
} from "@/components/GroupFields";
import { OrganizerPicker } from "@/components/OrganizerSelector";
import { FormSheet, SwitchRow } from "@/components/sheet-parts";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Button } from "@/components/ui/button";
import { appStore, findPerson, useApp } from "@/lib/app-store";
import { newId } from "@/lib/event-rules";
import type { AccessChange, GroupState } from "@/lib/group-rules";
import { toContact } from "@/lib/people";

export type NewGroupStart = Partial<
  Pick<GroupState, "name" | "description" | "visibility" | "mode">
>;

export function NewGroupSheet({
  start = {},
  onCreated,
  onClose,
}: {
  /** Suggestion to begin with ("Equipe de …"). */
  start?: NewGroupStart;
  onCreated: (id: string) => void;
  onClose: () => void;
}) {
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
    access: {
      visibility: start.visibility ?? "public",
      mode: start.mode ?? "open",
      sources: [],
    } as AccessChange,
    // Whoever creates it can take care of it, even without being a general admin.
    admins: [...new Set([...community.admins, viewer])],
    join: true,
  }));
  const [d, setD] = useState(initial);
  const [picking, setPicking] = useState(false);
  const [symbolOpen, setSymbolOpen] = useState(false);
  const admins = d.admins.flatMap((a) => findPerson(people, a) ?? []);
  const manual = d.access.mode === "open" || d.access.mode === "managed";

  return (
    <FormSheet
      title="Criar grupo"
      dirty={JSON.stringify(d) !== JSON.stringify(initial)}
      fresh={Boolean(start.name)}
      valid={infoIsValid(d.info) && participationIsValid(d.access) && d.admins.length > 0}
      submitLabel="Criar grupo"
      blockClose={symbolOpen}
      onClose={onClose}
      onInnerClose={() => setPicking(false)}
      onSubmit={() => {
        appStore.setGroups((all) => ({
          ...all,
          [id]: {
            id,
            name: d.info.name.trim(),
            description: d.info.description.trim(),
            icon: d.info.icon,
            color: d.info.color,
            whatsapp: d.info.whatsapp.trim() || undefined,
            ...d.access,
            members: manual && d.join ? [viewer] : [],
            admins: d.admins,
            responsibles: [],
            grants: { assignAdmins: false, editAccess: true },
            accesses: [],
            controls: { ...community.controls },
          },
        }));
        toast("Grupo criado");
        onCreated(id);
      }}
      inner={
        picking ? (
          <OrganizerPicker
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
      <GroupInfoFields
        value={d.info}
        onPickerOpen={setSymbolOpen}
        onChange={(info) => setD({ ...d, info })}
      />
      <ParticipationFields
        id={id}
        groups={groups}
        value={d.access}
        onChange={(access) => setD({ ...d, access })}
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
    </FormSheet>
  );
}
