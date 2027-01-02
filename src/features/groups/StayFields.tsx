import { isAutomatic, type Participation } from "@/domain/groups";
import { nextAllowed } from "@/domain/stays";
import { capitalize } from "@/domain/text";
import type { GroupId, Stay } from "@/domain/types";
import { fieldLabel } from "@/components/field-styles";
import { OptionCard } from "@/components/OptionCard";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Stepper } from "@/components/Stepper";
import { SwitchRow } from "@/components/SwitchRow";
import { DestinationField } from "@/features/groups/DestinationField";
import { unitNames } from "@/features/groups/stay-texts";
import { useApp, useWords } from "@/store/hooks";

const units = (["weeks", "months"] as const).map((value) => ({
  value,
  label: capitalize(unitNames[value].many),
}));

interface FieldsProps {
  id: GroupId;
  value: Participation;
  onChange: (value: Participation) => void;
}

/** How long each person stays, and where they go afterwards. */
export function StayFields({ id, value: d, onChange }: FieldsProps) {
  const { groups, settings } = useApp();
  const w = useWords();
  // Whoever takes part automatically leaves when leaving the groups of origin.
  if (isAutomatic(d.mode)) return null;
  const { stay } = d;
  const set = (values: Partial<Stay>) =>
    onChange({ ...d, stay: { unit: "events", count: 1, ...stay, ...values } });
  const time = stay && stay.unit !== "events" ? stay.unit : null;
  const count = (label: string) =>
    stay && (
      <Stepper label={label} value={stay.count} onChange={(value) => set({ count: value })} />
    );
  return (
    <fieldset className="space-y-2">
      <legend className={`${fieldLabel} mb-1.5`}>Até quando a pessoa fica</legend>
      <OptionCard
        on={!stay}
        title="Até sair ou alguém tirar"
        onSelect={() => onChange({ ...d, stay: undefined })}
      />
      {(settings.modules.events || stay?.unit === "events") && (
        <OptionCard
          on={stay?.unit === "events"}
          title={`Até participar de ${w.many}`}
          help="Sai no dia seguinte. Se houver chamada, só conta quem veio."
          onSelect={() => set({ unit: "events", ...(stay?.unit !== "events" && { count: 1 }) })}
        />
      )}
      <OptionCard
        on={Boolean(time)}
        title="Por um tempo"
        help="Contado desde o dia em que a pessoa entrou."
        onSelect={() => !time && set({ unit: "months", count: 1 })}
      />
      {stay && (
        <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex min-h-11 items-center justify-between gap-3">
            {time ? (
              <SegmentedControl
                label="Semanas ou meses"
                className="flex-1"
                options={units}
                value={time}
                onChange={(unit) => set({ unit })}
              />
            ) : (
              <span className="text-sm font-bold">
                Quant{w.o}s {w.many}
              </span>
            )}
            {count(time ? "Quanto tempo" : `Quant${w.o}s ${w.many}`)}
          </div>
          <DestinationField
            id="group-next"
            label="Depois, vai para"
            none="Nenhum outro grupo"
            value={stay.next}
            allowed={(group) => nextAllowed(groups, id, group.id)}
            onChange={(next) => set({ next })}
          />
          <p className="text-sm text-muted-foreground">
            Não vale para quem administra ou é responsável pelo grupo.
          </p>
        </div>
      )}
    </fieldset>
  );
}

/** Who sees who takes part, in the group and in the lists of who confirmed. */
export function SeeFields({ value: d, onChange }: Omit<FieldsProps, "id">) {
  const { settings } = useApp();
  return (
    <fieldset className="space-y-2">
      <legend className={`${fieldLabel} mb-1.5`}>Quem vê quem participa</legend>
      <SwitchRow
        title="Participantes veem uns aos outros"
        help={
          d.hidesMembers
            ? "Ninguém no grupo sabe quem mais participa. Quem cuida dele continua vendo."
            : "Cada participante pode ver a lista de pessoas do grupo."
        }
        checked={!d.hidesMembers}
        onChange={(see) => onChange({ ...d, hidesMembers: !see || undefined })}
      />
      {settings.modules.events && (
        <SwitchRow
          title="Separar nas listas de confirmados"
          help={
            d.apart
              ? "Só quem cuida da presença ou do grupo vê os nomes. Os outros veem quantos são."
              : "Os nomes aparecem junto com os de todos."
          }
          checked={Boolean(d.apart)}
          onChange={(apart) => onChange({ ...d, apart: apart || undefined })}
        />
      )}
    </fieldset>
  );
}
