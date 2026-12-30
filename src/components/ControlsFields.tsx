import type { EventControls, ModuleKey } from "@/data/community";
import { Button } from "@/components/ui/button";
import { fieldLabel, SwitchRow } from "@/components/sheet-parts";
import { useWords } from "@/lib/app-store";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";

const showOptions = [
  ["list", "Nomes"],
  ["count", "Só o total"],
  ["none", "Nada"],
] as const;

export function Stepper({
  value,
  min = 1,
  max = 20,
  label,
  onChange,
}: {
  value: number;
  min?: number;
  max?: number;
  label: string;
  onChange: (value: number) => void;
}) {
  const round =
    "h-11 w-11 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80";
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Diminuir"
        className={round}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus aria-hidden className="h-4 w-4" />
      </Button>
      <output className="w-8 text-center text-lg font-extrabold" aria-live="polite">
        {value}
      </output>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Aumentar"
        className={round}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus aria-hidden className="h-4 w-4" />
      </Button>
    </div>
  );
}

/** What an event keeps track of. The same fields serve the community, the group and the event. */
export function ControlsFields({
  value,
  onChange,
  modules,
  priced,
}: {
  value: EventControls;
  onChange: (value: EventControls) => void;
  modules: Record<ModuleKey, boolean>;
  /** Event without a price: payment control has nothing to track. Undefined for defaults. */
  priced?: boolean;
}) {
  const w = useWords();
  const set = (patch: Partial<EventControls>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-3">
      <SwitchRow
        title="Fazer chamada"
        help="Registra quem realmente veio."
        checked={value.attendance}
        onChange={(attendance) => set({ attendance })}
      />
      {modules.payments && priced !== false && (
        <SwitchRow
          title="Controlar pagamento"
          help={
            priced === undefined
              ? `Marca quem já pagou, n${w.o}s ${w.many} com valor.`
              : "Marca quem já pagou."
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
        <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1">
          {showOptions.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={value.showConfirmed === key}
              onClick={() => set({ showConfirmed: key })}
              className={cn(
                "min-h-11 rounded-lg px-1 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                value.showConfirmed === key
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Quem cuida d{w.o} {w.one} sempre vê os nomes.
        </p>
      </fieldset>
    </div>
  );
}
