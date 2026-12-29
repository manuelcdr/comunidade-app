import { useState } from "react";
import { CalendarPlus, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { member } from "@/data/community";
import { useGroupStore } from "@/lib/group-store";
import { colorSolid } from "@/lib/group-presentation";
import type { EventTemplate } from "@/lib/event-templates";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { AdminMenu } from "@/components/AdminMenu";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

/** Management area for community-wide event templates. */
export function TemplatesSheet({
  templates,
  onClose,
  onUse,
  onNew,
  onEdit,
  onCopy,
  onDelete,
}: {
  templates: EventTemplate[];
  onClose: () => void;
  onUse: (t: EventTemplate) => void;
  onNew: () => void;
  onEdit: (t: EventTemplate) => void;
  onCopy: (t: EventTemplate) => void;
  onDelete: (id: string) => void;
}) {
  const groups = useGroupStore().groups;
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
          <DrawerHeader className="flex items-center justify-between gap-3 px-5 text-left">
            <div>
              <DrawerTitle className="font-display text-2xl font-semibold">
                Modelos de encontro
              </DrawerTitle>
              <DrawerDescription>
                Configurações iniciais para começar um encontro.
              </DrawerDescription>
            </div>
          </DrawerHeader>
          <div
            className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            data-vaul-no-drag
          >
            {templates.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">Nenhum modelo ainda.</p>
            )}
            {templates.map((t) => {
              const fallback = groups[t.audience[0] ?? "comunidade"];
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
                        {[t.time, t.location, t.audience.map((g) => groups[g].name).join(", ")]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    {member.canManageTemplates && (
                      <AdminMenu
                        label={`Gerenciar modelo ${t.title}`}
                        items={[
                          { label: "Editar modelo", icon: Pencil, onSelect: () => onEdit(t) },
                          { label: "Copiar modelo", icon: Copy, onSelect: () => onCopy(t) },
                          { label: "Excluir modelo", icon: Trash2, onSelect: () => setDeleting(t) },
                        ]}
                      />
                    )}
                  </div>
                  {member.canUseTemplates && (
                    <Button
                      type="button"
                      variant="secondary"
                      className="mt-3 h-11 w-full rounded-xl font-bold"
                      onClick={() => onUse(t)}
                    >
                      <CalendarPlus className="h-4 w-4" aria-hidden />
                      Criar encontro com este modelo
                    </Button>
                  )}
                </article>
              );
            })}
            {member.canManageTemplates && (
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
      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <AlertDialogContent className="max-w-sm rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir modelo?</AlertDialogTitle>
            <AlertDialogDescription>
              Encontros já criados com “{deleting?.title}” não serão alterados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Manter modelo</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleting) onDelete(deleting.id);
                setDeleting(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
