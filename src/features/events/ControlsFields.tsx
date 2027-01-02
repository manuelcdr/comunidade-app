import type { Contribution, EventControls, ModuleKey } from "@/domain/types";
import { fieldLabel } from "@/components/field-styles";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Stepper } from "@/components/Stepper";
import { SwitchRow } from "@/components/SwitchRow";
import { useWords } from "@/store/hooks";

const showOptions = [
  { value: "list", label: "Nomes" },
  { value: "count", label: "Só o total" },
  { value: "none", label: "Nada" },
] as const;

/** What an event keeps track of. The same fields serve the community, the group and the event. */
export function ControlsFields({
  value,
  onChange,
  modules,
  contribution,
}: {
  value: EventControls;
  onChange: (value: EventControls) => void;
  modules: Record<ModuleKey, boolean>;
  /** A free event has no payments to track. Undefined for defaults. */
  contribution?: Contribution["kind"];
}) {
  const w = useWords();
  const set = (patch: Partial<EventControls>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-3">
      <SwitchRow
        title="Registrar presença"
        help="Marca quem realmente veio."
        checked={value.attendance}
        onChange={(attendance) => set({ attendance })}
      />
      {modules.payments && contribution !== "gratuito" && (
        <SwitchRow
          title={contribution === "voluntario" ? "Anotar contribuições" : "Controlar pagamento"}
          help={
            contribution === "voluntario"
              ? "Marca quem contribuiu e, se quiser, com quanto."
              : contribution === "valor"
                ? "Marca quem já pagou, mesmo que seja outro valor."
                : `Marca quem já pagou ou contribuiu, n${w.o}s ${w.many} que não são gratuit${w.o}s.`
          }
          checked={value.payment}
          onChange={(payment) => set({ payment })}
        />
      )}
      {modules.guests && (
        <>
          <SwitchRow
            title="Permitir convidados"
            help="A pessoa pode trazer alguém de fora."
            checked={value.guests}
            onChange={(guests) => set({ guests })}
          />
          {value.guests && (
            <div className="flex items-center justify-between gap-3 rounded-xl px-3 animate-in fade-in slide-in-from-top-1 duration-200">
              <span className="text-sm font-bold">Máximo por pessoa</span>
              <Stepper
                label="Máximo de convidados por pessoa"
                value={value.guestLimit}
                onChange={(guestLimit) => set({ guestLimit })}
              />
            </div>
          )}
        </>
      )}
      <fieldset>
        <legend className={fieldLabel}>O que as pessoas veem dos confirmados</legend>
        <SegmentedControl
          label="O que as pessoas veem dos confirmados"
          className="mt-1.5"
          options={showOptions}
          value={value.showConfirmed}
          onChange={(showConfirmed) => set({ showConfirmed })}
        />
        <p className="mt-1.5 text-sm text-muted-foreground">
          Quem cuida d{w.o} {w.one} sempre vê os nomes.
        </p>
      </fieldset>
    </div>
  );
}
