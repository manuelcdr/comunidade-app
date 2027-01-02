import { Check, Lock, LockOpen } from "lucide-react";
import { fromSpParts, spParts } from "@/domain/dates";
import { openWays } from "@/domain/entry-ways";
import { listText } from "@/domain/text";
import { headcount } from "@/domain/events";
import { newTier } from "@/domain/tier-draft";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SwitchRow } from "@/components/SwitchRow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ControlsFields } from "@/features/events/ControlsFields";
import type { EventTabProps } from "@/features/events/form/EventForm";
import { TierEditor } from "@/features/events/form/TierEditor";
import { cn } from "@/lib/utils";
import { useApp } from "@/store/hooks";

const openOptions = [
  { value: true, label: "Aberto", icon: LockOpen },
  { value: false, label: "Fechado", icon: Lock },
];

/** Who is invited, until when, how many fit, how much it costs and what to keep track of. */
export function ParticipationTab({ form, isTemplate }: EventTabProps) {
  const { event, main, patch } = form;
  const { tiers } = form.draft;
  const app = useApp();
  const { settings } = app;
  const welcoming = openWays(app).filter((way) => way.chooseEvent);
  const deadline = event.deadline ? spParts(event.deadline) : null;
  const confirmed = isTemplate ? 0 : headcount(event);
  return (
    <>
      <fieldset className="space-y-2">
        <legend className="text-sm font-bold">
          {isTemplate ? "Para quem costuma ser" : "Para quem é"}
        </legend>
        <div className="flex flex-wrap gap-2">
          {form.audienceChoices.map(({ group: g, locked }) => {
            const on = event.audience.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={on}
                disabled={locked}
                onClick={() => form.toggleAudience(g.id)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground",
                )}
              >
                {locked ? (
                  <Lock className="h-4 w-4" aria-hidden />
                ) : (
                  on && <Check className="h-4 w-4" aria-hidden />
                )}
                {g.name}
              </button>
            );
          })}
        </div>
        {event.audience.length > 1 && form.suggesting && (
          <p className="text-sm text-muted-foreground">
            Os organizadores sugeridos são de {main.name}, o primeiro grupo escolhido.
          </p>
        )}
      </fieldset>
      {!isTemplate && (
        <div className="space-y-2">
          <Label htmlFor="event-deadline">Confirmar até</Label>
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="event-deadline"
              type="date"
              value={deadline?.date ?? ""}
              onChange={(e) => {
                if (!e.target.value) return patch({ deadline: undefined });
                const date = fromSpParts(e.target.value, deadline?.time ?? "23:59");
                if (date) patch({ deadline: date });
              }}
              className="h-11 min-w-0 rounded-xl bg-card"
            />
            <Input
              aria-label="Horário do prazo"
              type="time"
              disabled={!deadline}
              value={deadline?.time ?? ""}
              onChange={(e) => {
                if (!deadline) return;
                const date = fromSpParts(deadline.date, e.target.value);
                if (date) patch({ deadline: date });
              }}
              className="h-11 min-w-0 rounded-xl bg-card"
            />
          </div>
          {deadline && (
            <Button
              type="button"
              variant="ghost"
              className="h-11 rounded-xl"
              onClick={() => patch({ deadline: undefined })}
            >
              Remover prazo
            </Button>
          )}
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="event-capacity">Capacidade</Label>
        <Input
          id="event-capacity"
          type="number"
          inputMode="numeric"
          min={1}
          max={9999}
          placeholder="Sem limite"
          value={event.capacity ?? ""}
          onChange={(e) => {
            const n = Number(e.target.value);
            patch({ capacity: n > 0 ? Math.min(Math.round(n), 9999) : undefined });
          }}
          className="h-11 rounded-xl bg-card"
        />
        {event.capacity != null && event.capacity < confirmed && (
          <p className="text-sm text-muted-foreground">
            Já há {confirmed} pessoas confirmadas. Ninguém é retirado; só não entram outras.
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label>Confirmações de presença</Label>
        <SegmentedControl
          label="Confirmações de presença"
          options={openOptions}
          value={event.confirmationsOpen}
          onChange={(confirmationsOpen) => patch({ confirmationsOpen })}
        />
      </div>
      {(welcoming.length > 0 || event.welcome) && (
        <SwitchRow
          title="Recebe quem está chegando"
          help={`Aparece para escolher ${welcoming.length ? `em ${listText(welcoming.map((way) => `“${way.name}”`))}` : "na página pública"}, com título, data e local.`}
          checked={Boolean(event.welcome)}
          onChange={(welcome) => patch({ welcome })}
        />
      )}
      <div className="space-y-2">
        <Label htmlFor="event-contribution">Contribuição</Label>
        <Select
          value={event.contribution.kind}
          onValueChange={(kind) => {
            if (kind === "valor") {
              patch({ contribution: { kind, tiers: [] } });
              if (!tiers.length) form.setTiers([newTier()]);
            } else patch({ contribution: { kind: kind as "gratuito" | "voluntario" } });
          }}
        >
          <SelectTrigger id="event-contribution" className="h-11 rounded-xl bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gratuito">Gratuito</SelectItem>
            <SelectItem value="voluntario">Contribuição voluntária</SelectItem>
            <SelectItem value="valor">Valor</SelectItem>
          </SelectContent>
        </Select>
        {event.contribution.kind === "valor" && (
          <TierEditor value={tiers} onChange={form.setTiers} />
        )}
      </div>
      <div className="space-y-3 border-t border-border pt-5">
        <h3 className="font-display text-lg font-semibold">O que acompanhar</h3>
        <ControlsFields
          value={event.controls}
          modules={settings.modules}
          contribution={event.contribution.kind}
          onChange={(controls) => patch({ controls })}
        />
      </div>
    </>
  );
}
