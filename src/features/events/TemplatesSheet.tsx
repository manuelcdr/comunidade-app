import { useState } from "react";
import { CalendarPlus, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { groupOrCommunity } from "@/domain/groups";
import { permissionsFor } from "@/domain/permissions";
import type { EventTemplate } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { Confirm } from "@/components/Confirm";
import { ContentSheet } from "@/components/ContentSheet";
import { Button } from "@/components/ui/button";
import { useApp, useRules, useWords } from "@/store/hooks";
import { SymbolTile } from "@/symbols/SymbolTile";

/** Models to start an event from. Anyone who creates events uses them; few may change them. */
export function TemplatesSheet({
  canUse,
  canManage,
  onClose,
  onUse,
  onNew,
  onEdit,
  onCopy,
  onDelete,
}: {
  canUse: boolean;
  canManage: boolean;
  onClose: () => void;
  onUse: (t: EventTemplate) => void;
  onNew: () => void;
  onEdit: (t: EventTemplate) => void;
  onCopy: (t: EventTemplate) => void;
  onDelete: (id: string) => void;
}) {
  const { templates } = useApp();
  const ctx = useRules();
  const w = useWords();
  const [deleting, setDeleting] = useState<EventTemplate | null>(null);
  return (
    <>
      <ContentSheet
        title={`Modelos de ${w.one}`}
        description={`Configurações iniciais para começar ${w.um} ${w.one}.`}
        className="space-y-3"
        onClose={() => !deleting && onClose()}
      >
        {templates.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">Nenhum modelo ainda.</p>
        )}
        {templates.map((t) => {
          const main = groupOrCommunity(ctx.groups, t.audience[0]);
          // Private groups are never named to whoever does not know them.
          const audience = t.audience.flatMap((id) =>
            ctx.groups[id] && permissionsFor(ctx, id).canSee ? [ctx.groups[id].name] : [],
          );
          return (
            <article key={t.id} className="rounded-2xl border border-border/80 bg-card p-4">
              <div className="flex items-start gap-3">
                <SymbolTile symbol={t.symbol ?? main.icon} color={t.color ?? main.color} />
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
      </ContentSheet>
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
