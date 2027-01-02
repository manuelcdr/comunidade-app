import { Plus } from "lucide-react";
import { permissionsFor } from "@/domain/permissions";
import type { GroupId } from "@/domain/types";
import { GearButton } from "@/components/GearButton";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import { DestinationField } from "@/features/groups/DestinationField";
import { stayRule } from "@/features/groups/stay-texts";
import { useApp, useRules, useWords } from "@/store/hooks";

interface Arrival {
  separate: boolean;
  group: GroupId | undefined;
}

/** The link only says which group; how long people stay there is a rule of the group itself. */
export function ArrivalFields({
  separate,
  group: id,
  onChange,
  onCreate,
  onConfigure,
}: Arrival & {
  onChange: (arrival: Arrival) => void;
  onCreate: () => void;
  onConfigure: (group: GroupId) => void;
}) {
  const { groups } = useApp();
  const ctx = useRules();
  const w = useWords();
  const group = id ? groups[id] : undefined;
  return (
    <section className="space-y-3">
      <h3 className="font-display text-lg font-semibold">Quem chega</h3>
      <SwitchRow
        title="Diferenciar quem chega por este link"
        help={
          separate
            ? "Além da comunidade, a pessoa entra em um grupo."
            : "A pessoa entra só na comunidade, como todos."
        }
        checked={separate}
        onChange={(on) => onChange({ separate: on, group: id })}
      />
      {separate && (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
          <DestinationField
            id="arrival-group"
            label="Em qual grupo a pessoa entra?"
            value={id}
            onChange={(next) => onChange({ separate, group: next })}
          />
          {group && permissionsFor(ctx, group.id).canManage && (
            <div className="flex items-center gap-2 rounded-xl bg-secondary py-1 pl-3 pr-1">
              <p className="flex-1 py-2 text-sm">
                {stayRule(group, groups, w) ??
                  "No grupo você define até quando a pessoa fica e para onde vai depois."}
              </p>
              <GearButton
                label={`Configurar o grupo ${group.name}`}
                onClick={() => onConfigure(group.id)}
              />
            </div>
          )}
          {ctx.mine.has("manage_groups") && (
            <Button
              type="button"
              variant="ghost"
              className="h-11 rounded-xl px-3 font-bold text-primary hover:text-primary"
              onClick={onCreate}
            >
              <Plus aria-hidden className="h-4 w-4" />
              Criar grupo
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
