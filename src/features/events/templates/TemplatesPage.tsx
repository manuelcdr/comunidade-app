import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { CalendarPlus, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { groupOrCommunity } from "@/domain/groups";
import { audienceOptions, managesTemplates, permissionsFor } from "@/domain/permissions";
import type { EventTemplate } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { Confirm } from "@/components/Confirm";
import { SheetFooter } from "@/components/SheetFooter";
import { Button } from "@/components/ui/button";
import { InnerPage, PageGate } from "@/features/shell/InnerPage";
import { templateActions } from "@/store/actions/events";
import { useApp, useRules, useWords } from "@/store/hooks";
import { SymbolTile } from "@/symbols/SymbolTile";

/** Models to start an event from. Anyone who creates events uses them; few may change them. */
export function TemplatesPage() {
  const ctx = useRules();
  const w = useWords();
  const canUse = audienceOptions(ctx).length > 0;
  const canManage = managesTemplates(ctx);
  return (
    <PageGate parent="/encontros" title={`Modelos de ${w.one}`} allowed={canUse || canManage}>
      <Templates canUse={canUse} canManage={canManage} />
    </PageGate>
  );
}

function Templates({ canUse, canManage }: { canUse: boolean; canManage: boolean }) {
  const { templates } = useApp();
  const ctx = useRules();
  const w = useWords();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<EventTemplate | null>(null);
  return (
    <InnerPage parent="/encontros" title={`Modelos de ${w.one}`}>
      <div className="flex-1 space-y-3 px-5 pb-8 pt-4">
        <p className="text-sm text-muted-foreground">
          {w.O} {w.one} já começa preenchid{w.o}: grupo, horário, presença, valores. Ao criar, dá
          para mudar tudo.
        </p>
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
                  <h2 className="font-display text-lg font-semibold leading-snug">{t.title}</h2>
                  <p className="text-sm text-muted-foreground">
                    {[t.time, t.location, audience.join(", ")].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {canManage && (
                  <AdminMenu
                    label={`Gerenciar modelo ${t.title}`}
                    items={[
                      {
                        label: "Editar modelo",
                        icon: Pencil,
                        onSelect: () =>
                          void navigate({
                            to: "/encontros/modelos/$modelo",
                            params: { modelo: t.id },
                          }),
                      },
                      {
                        label: "Copiar modelo",
                        icon: Copy,
                        onSelect: () => {
                          templateActions.copy(t);
                          toast("Modelo copiado");
                        },
                      },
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
                  asChild
                  variant="secondary"
                  className="mt-3 h-11 w-full rounded-xl font-bold"
                >
                  {/* In place of this page: once created, the person is back at the agenda. */}
                  <Link to="/encontros/novo" search={{ modelo: t.id }} replace>
                    <CalendarPlus className="h-4 w-4" aria-hidden />
                    Usar este modelo
                  </Link>
                </Button>
              )}
            </article>
          );
        })}
      </div>
      {canManage && (
        <SheetFooter>
          <Button asChild className="h-11 w-full rounded-xl font-bold">
            <Link to="/encontros/modelos/novo">
              <Plus className="h-4 w-4" aria-hidden />
              Novo modelo
            </Link>
          </Button>
        </SheetFooter>
      )}
      <Confirm
        open={Boolean(deleting)}
        title="Excluir modelo?"
        body={`${w.O}s ${w.many} já criad${w.o}s com “${deleting?.title ?? ""}” não mudam.`}
        action="Excluir"
        keep="Manter modelo"
        danger
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            templateActions.remove(deleting.id);
            toast("Modelo excluído");
          }
          setDeleting(null);
        }}
      />
    </InnerPage>
  );
}
