import { useState } from "react";
import { CalendarPlus, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { COMMUNITY } from "@/data/community";
import { AdminMenu } from "@/components/AdminMenu";
import { Confirm } from "@/components/sheet-parts";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { permissionsFor, useRules, useWords } from "@/lib/app-store";
import type { EventTemplate } from "@/lib/event-templates";
import { colorSolid } from "@/lib/group-presentation";
import { cn } from "@/lib/utils";

/** Management area for community-wide event templates. */
export function TemplatesSheet({
  templates,
  canUse,
  canManage,
  onClose,
  onUse,
  onNew,
  onEdit,
  onCopy,
  onDelete,
}: {
  templates: EventTemplate[];
  canUse: boolean;
  canManage: boolean;
  onClose: () => void;
  onUse: (t: EventTemplate) => void;
  onNew: () => void;
  onEdit: (t: EventTemplate) => void;
  onCopy: (t: EventTemplate) => void;
  onDelete: (id: string) => void;
}) {
  const ctx = useRules();
  const w = useWords();
  const [deleting, setDeleting] = useState<EventTemplate | null>(null);
  return (
    <>
      <Drawer
        open
        onOpenChange={(open) => {
          if (!open && !deleting) onClose();
        }}
      >
        <DrawerContent className="mx-auto max-h-[94dvh] max-w-xl">
          <DrawerHeader className="px-5 text-left">
            <DrawerTitle className="font-display text-2xl font-semibold">
              Modelos de {w.one}
            </DrawerTitle>
            <DrawerDescription>
              Configurações iniciais para começar {w.um} {w.one}.
            </DrawerDescription>
          </DrawerHeader>
          <div
            className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            data-vaul-no-drag
          >
            {templates.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">Nenhum modelo ainda.</p>
            )}
            {templates.map((t) => {
              const fallback = ctx.groups[t.audience[0] ?? COMMUNITY] ?? ctx.groups[COMMUNITY]!;
              // Private groups are never named to whoever does not know them.
              const audience = t.audience.flatMap((id) =>
                ctx.groups[id] && permissionsFor(ctx, id).canSee ? [ctx.groups[id].name] : [],
              );
              return (
                <article key={t.id} className="rounded-2xl border border-border/80 bg-card p-4">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
                        colorSolid[t.color ?? fallback.color],
                      )}
                    >
                      <SymbolGlyph symbol={t.symbol ?? fallback.icon} className="h-5 w-5 text-xl" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-semibold leading-snug">{t.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {[t.time, t.location, audience.join(", ")].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    {canManage && (
                      <AdminMenu
                        label={`Gerenciar modelo ${t.title}`}
                        items={[
                          { label: "Editar modelo", icon: Pencil, onSelect: () => onEdit(t) },
                          { label: "Copiar modelo", icon: Copy, onSelect: () => onCopy(t) },
                          {
                            label: "Excluir modelo",
                            icon: Trash2,
                            danger: true,
                            onSelect: () => setDeleting(t),
                          },
                        ]}
                      />
                    )}
                  </div>
                  {canUse && (
                    <Button
                      type="button"
                      variant="secondary"
                      className="mt-3 h-11 w-full rounded-xl font-bold"
                      onClick={() => onUse(t)}
                    >
                      <CalendarPlus className="h-4 w-4" aria-hidden />
                      Usar este modelo
                    </Button>
                  )}
                </article>
              );
            })}
            {canManage && (
              <Button
                type="button"
                variant="ghost"
                className="h-11 w-full rounded-xl font-bold"
                onClick={onNew}
              >
                <Plus className="h-4 w-4" aria-hidden />
                Novo modelo
              </Button>
            )}
          </div>
        </DrawerContent>
      </Drawer>
      <Confirm
        open={Boolean(deleting)}
        title="Excluir modelo?"
        body={`${w.O}s ${w.many} já criad${w.o}s com “${deleting?.title ?? ""}” não mudam.`}
        action="Excluir"
        keep="Manter modelo"
        danger
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) onDelete(deleting.id);
          setDeleting(null);
        }}
      />
    </>
  );
}
