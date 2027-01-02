import { sourceAllowed, type Participation } from "@/domain/groups";
import {
  COMMUNITY,
  type GroupId,
  type GroupMap,
  type ParticipationMode,
  type Visibility,
} from "@/domain/types";
import { fieldLabel } from "@/components/field-styles";
import { OptionCard } from "@/components/OptionCard";
import { modeHelp, modeLabels } from "@/features/groups/group-form";
import { GroupIcon } from "@/features/groups/GroupIcon";
import { SeeFields, StayFields } from "@/features/groups/StayFields";

/** Who finds the group, how people join it, for how long, and who sees them. */
export function ParticipationFields({
  id,
  groups,
  value: d,
  powered,
  onChange,
}: {
  id: GroupId;
  groups: GroupMap;
  value: Participation;
  /** Groups with accesses only take people included by someone. */
  powered?: boolean;
  onChange: (value: Participation) => void;
}) {
  const candidates = Object.values(groups).filter(
    (g) => g.id !== id && g.id !== COMMUNITY && (!g.archived || d.sources.includes(g.id)),
  );
  return (
    <>
      <fieldset className="space-y-2">
        <legend className={`${fieldLabel} mb-1.5`}>Visibilidade</legend>
        {(
          [
            ["public", "Público", "Pode ser encontrado pela comunidade."],
            ["private", "Privativo", "Só aparece para quem participa ou administra."],
          ] as [Visibility, string, string][]
        ).map(([k, l, h]) => (
          <OptionCard
            key={k}
            on={d.visibility === k}
            title={l}
            help={h}
            onSelect={() => onChange({ ...d, visibility: k })}
          />
        ))}
      </fieldset>
      <fieldset className="space-y-2">
        <legend className={`${fieldLabel} mb-1.5`}>Forma de participação</legend>
        {powered && (
          <p className="text-sm text-muted-foreground">
            Este grupo dá acessos, então as pessoas entram só quando alguém autorizado inclui.
          </p>
        )}
        {(Object.keys(modeLabels) as ParticipationMode[]).map((k) => (
          <OptionCard
            key={k}
            on={d.mode === k}
            title={modeLabels[k]}
            help={modeHelp[k]}
            disabled={Boolean(powered) && k !== "managed"}
            onSelect={() => onChange({ ...d, mode: k })}
          />
        ))}
        {d.mode === "open" && d.visibility === "private" && (
          <p className="text-sm text-muted-foreground">
            Em grupos privativos ninguém entra sozinho: a entrada aberta vale só para grupos
            públicos.
          </p>
        )}
      </fieldset>
      {d.mode === "groups" && (
        <fieldset className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
          <legend className={`${fieldLabel} mb-1.5`}>Grupos de origem</legend>
          {candidates.map((g) => {
            const on = d.sources.includes(g.id);
            const allowed = on || sourceAllowed(groups, id, g.id);
            return (
              <OptionCard
                key={g.id}
                multiple
                on={on}
                disabled={!allowed}
                icon={<GroupIcon group={g} />}
                title={g.name}
                help={allowed ? undefined : "Já depende deste grupo"}
                onSelect={() =>
                  onChange({
                    ...d,
                    sources: on ? d.sources.filter((s) => s !== g.id) : [...d.sources, g.id],
                  })
                }
              />
            );
          })}
          {!d.sources.length && (
            <p className="text-sm text-destructive">Escolha pelo menos um grupo.</p>
          )}
        </fieldset>
      )}
      <StayFields id={id} value={d} onChange={onChange} />
      <SeeFields value={d} onChange={onChange} />
    </>
  );
}
