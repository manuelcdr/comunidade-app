import { Plus } from "lucide-react";
import { groupOrCommunity } from "@/domain/groups";
import type { EventTemplate } from "@/domain/types";
import { useApp } from "@/store/hooks";
import { SymbolTile } from "@/symbols/SymbolTile";

/** "Como deseja começar?": from scratch or from one of the templates. */
export function StartStep({
  onBlank,
  onTemplate,
}: {
  onBlank: () => void;
  onTemplate: (template: EventTemplate) => void;
}) {
  const { groups, templates } = useApp();
  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-6" data-vaul-no-drag>
      <p className="text-base font-semibold text-muted-foreground">Como deseja começar?</p>
      <button
        type="button"
        onClick={onBlank}
        className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-primary/40 bg-card px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
          <Plus className="h-6 w-6" aria-hidden />
        </span>
        <span className="text-lg font-extrabold">Criar do zero</span>
      </button>
      <p className="pt-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">
        Modelos da comunidade
      </p>
      {templates.map((t) => {
        const main = groupOrCommunity(groups, t.audience[0]);
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onTemplate(t)}
            className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SymbolTile symbol={t.symbol ?? main.icon} color={t.color ?? main.color} />
            <span className="min-w-0 flex-1 text-lg font-extrabold leading-tight">{t.title}</span>
          </button>
        );
      })}
    </div>
  );
}
