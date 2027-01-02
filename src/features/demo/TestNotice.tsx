import { Link } from "@tanstack/react-router";
import { Eye, FlaskConical } from "lucide-react";
import { findPerson } from "@/domain/people";
import type { EntryKind } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { demoActions } from "@/store/actions/demo";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** While there is no database, nothing sent here reaches anyone. */
export function TestNotice() {
  return (
    <p className="flex items-start gap-2 rounded-xl border border-dashed border-foreground/25 px-3 py-2 text-sm text-muted-foreground">
      <FlaskConical aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      Versão de teste: não escreva dados de verdade. O pedido fica só neste aparelho.
    </p>
  );
}

/** Shows how the request just sent arrives for the team. */
export function SeeAsTeam({ kind, leaderId }: { kind: EntryKind; leaderId?: string | undefined }) {
  const { people, groups } = useApp();
  const id = findPerson(people, leaderId)?.personId ?? groups["comunidade"]?.admins[0];
  if (!id) return null;
  return (
    <Button
      asChild
      variant="ghost"
      className="h-auto min-h-12 w-full whitespace-normal rounded-xl border border-dashed border-foreground/25 font-bold text-muted-foreground"
    >
      <Link
        to="/comunidade/acolhimento"
        onClick={() => {
          ui.set({ entryTab: kind === "welcome" && leaderId ? "talks" : "people" });
          demoActions.viewAs(id);
        }}
      >
        <Eye aria-hidden className="h-4 w-4" />
        Teste: ver como o pedido chega para {findPerson(people, id)?.name}
      </Link>
    </Button>
  );
}
