import { useState } from "react";
import { fromSpParts, spParts } from "@/domain/dates";
import { isPast } from "@/domain/events";
import { ColorPicker } from "@/components/ColorPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CoverField } from "@/features/events/form/CoverField";
import type { EventTabProps } from "@/features/events/form/EventFormSheet";
import { cn } from "@/lib/utils";
import { useApp, useWords } from "@/store/hooks";
import { symbolLabel } from "@/symbols/catalog";
import { SymbolPicker } from "@/symbols/SymbolPicker";
import { SymbolTile } from "@/symbols/SymbolTile";

/** What, when and where. */
export function MainTab({ form, isTemplate, onDialog }: EventTabProps) {
  const { event, main, patch } = form;
  const { now } = useApp();
  const w = useWords();
  const [picking, setPicking] = useState(false);
  const pick = (open: boolean) => {
    setPicking(open);
    onDialog(open);
  };
  // Choosing one of them fixes both, so a later change of group does not mix the two looks.
  const symbol = event.symbol ?? main.icon;
  const color = event.color ?? main.color;
  const when = spParts(event.date);
  const inPast = !isTemplate && isPast(event, now);
  return (
    <>
      <CoverField
        cover={event.cover}
        onChange={(cover) => patch({ cover })}
        onError={form.setError}
        onDialog={onDialog}
      />
      <div className="space-y-2">
        <Label htmlFor="event-title">Título *</Label>
        <Input
          id="event-title"
          required
          maxLength={80}
          value={event.title}
          onChange={(e) => patch({ title: e.target.value })}
          className="h-11 rounded-xl bg-card"
        />
      </div>
      <div className="space-y-2">
        <Label>Ícone e cor</Label>
        <Button
          type="button"
          variant="secondary"
          className="h-12 w-full justify-start gap-3 rounded-xl"
          onClick={() => pick(true)}
        >
          <SymbolTile symbol={symbol} color={color} size="sm" />
          <span className="truncate">{symbolLabel(symbol)}</span>
        </Button>
        <ColorPicker value={color} onChange={(next) => patch({ color: next, symbol })} />
      </div>
      <div className={cn("grid gap-3", isTemplate ? "grid-cols-1" : "grid-cols-2")}>
        {!isTemplate && (
          <div className="min-w-0 space-y-2">
            <Label htmlFor="event-date">Data *</Label>
            <Input
              id="event-date"
              type="date"
              required
              value={when.date}
              onChange={(e) => {
                const date = fromSpParts(e.target.value, when.time);
                if (date) patch({ date });
              }}
              className="h-11 min-w-0 rounded-xl bg-card"
            />
          </div>
        )}
        <div className="min-w-0 space-y-2">
          <Label htmlFor="event-time">{isTemplate ? "Horário habitual *" : "Horário *"}</Label>
          <Input
            id="event-time"
            type="time"
            required
            value={when.time}
            onChange={(e) => {
              const date = fromSpParts(when.date, e.target.value);
              if (date) patch({ date });
            }}
            className="h-11 min-w-0 rounded-xl bg-card"
          />
        </div>
      </div>
      {inPast && (
        <p className="-mt-3 text-sm text-muted-foreground">
          Esta data já passou: vai aparecer em {w.many} passad{w.o}s.
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="event-location">Local</Label>
        <Input
          id="event-location"
          maxLength={120}
          value={event.location}
          onChange={(e) => patch({ location: e.target.value })}
          className="h-11 rounded-xl bg-card"
        />
      </div>
      {picking && (
        <SymbolPicker
          value={symbol}
          color={color}
          onClose={() => pick(false)}
          onSelect={(next) => patch({ symbol: next, color })}
        />
      )}
    </>
  );
}
