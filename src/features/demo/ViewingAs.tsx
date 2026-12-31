import { Eye } from "lucide-react";
import { findPerson } from "@/domain/people";
import { describePerson } from "@/features/demo/describe-person";
import { useApp, useRules } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** Reminds who the app is being seen as, and opens the test panel. */
export function ViewingAs() {
  const { people, viewer, settings } = useApp();
  const ctx = useRules();
  const me = findPerson(people, viewer);
  return (
    <button
      type="button"
      onClick={() => ui.set({ personaOpen: true })}
      className="mt-10 flex min-h-16 w-full items-center gap-3 rounded-2xl border border-dashed border-foreground/25 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Eye aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">Modo de teste: vendo como {me?.name}</span>
        <span className="block text-sm text-muted-foreground">
          {me && describePerson(ctx, me, settings.newcomerTerm)}
        </span>
      </span>
      <span className="text-sm font-bold text-primary">Trocar</span>
    </button>
  );
}
