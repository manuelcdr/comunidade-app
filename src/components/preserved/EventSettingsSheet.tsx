import { SlidersHorizontal } from "lucide-react";
import type { CommunityEvent, GroupId } from "@/components/preserved/legacy-community";
import { groups } from "@/components/preserved/legacy-community";
import { fromSpParts, spParts } from "@/lib/sp-date";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function EventSettingsSheet({
  open,
  onOpenChange,
  draft,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draft: CommunityEvent;
  onChange: (patch: Partial<CommunityEvent>) => void;
}) {
  const when = spParts(draft.date);
  const deadline = draft.deadline ? spParts(draft.deadline) : null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto max-h-[92dvh] max-w-xl">
        <div className="overflow-y-auto">
          <DrawerHeader className="px-5 pb-3 pt-5 text-left sm:text-left">
            <DrawerTitle className="flex items-center gap-2 font-display text-2xl font-semibold">
              <SlidersHorizontal aria-hidden className="h-6 w-6 text-primary" />
              Mais configurações
            </DrawerTitle>
            <DrawerDescription>
              As mudanças entram no rascunho do encontro até você salvar.
            </DrawerDescription>
          </DrawerHeader>

          <div className="space-y-4 px-5 py-2">
            <div className="space-y-2">
              <Label htmlFor="set-date">Data</Label>
              <Input
                id="set-date"
                type="date"
                value={when.date}
                onChange={(e) => {
                  const d = fromSpParts(e.target.value, when.time);
                  if (d) onChange({ date: d });
                }}
                className="h-11 rounded-xl bg-card"
              />
            </div>
            <div className="space-y-2">
              <Label>Grupo</Label>
              <Select
                value={draft.groupId}
                onValueChange={(v) => onChange({ groupId: v as GroupId })}
              >
                <SelectTrigger className="h-11 rounded-xl bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(groups).map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="set-capacity">Capacidade</Label>
              <Input
                id="set-capacity"
                type="number"
                inputMode="numeric"
                min={1}
                max={9999}
                placeholder="Sem limite"
                value={draft.capacity ?? ""}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  onChange({
                    capacity: Number.isFinite(n) && n > 0 ? Math.min(n, 9999) : undefined,
                  });
                }}
                className="h-11 rounded-xl bg-card"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="set-deadline">Prazo final para confirmar</Label>
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <Input
                  id="set-deadline"
                  type="date"
                  value={deadline?.date ?? ""}
                  onChange={(e) => {
                    if (!e.target.value) return onChange({ deadline: undefined });
                    const d = fromSpParts(e.target.value, deadline?.time ?? "23:59");
                    if (d) onChange({ deadline: d });
                  }}
                  className="h-11 rounded-xl bg-card"
                />
                <Input
                  aria-label="Horário do prazo"
                  type="time"
                  disabled={!deadline}
                  value={deadline?.time ?? ""}
                  onChange={(e) => {
                    if (!deadline || !e.target.value) return;
                    const d = fromSpParts(deadline.date, e.target.value);
                    if (d) onChange({ deadline: d });
                  }}
                  className="h-11 w-32 rounded-xl bg-card"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="set-guidance">Orientações</Label>
              <Textarea
                id="set-guidance"
                rows={4}
                maxLength={1000}
                placeholder="Uma orientação por linha"
                defaultValue={(draft.guidance ?? []).join("\n")}
                onChange={(e) => {
                  const items = e.target.value
                    .split("\n")
                    .map((l) => l.trim())
                    .filter(Boolean);
                  onChange({ guidance: items.length ? items : undefined });
                }}
                className="rounded-xl bg-card"
              />
            </div>
          </div>

          <DrawerFooter className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-11 rounded-xl font-bold"
            >
              Pronto
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
