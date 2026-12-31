import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, Check, ChevronRight, DoorOpen, Palette, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { callName } from "@/domain/people";
import { byName } from "@/domain/text";
import type { Person } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { ContentSheet } from "@/components/ContentSheet";
import { Button } from "@/components/ui/button";
import { describePerson } from "@/features/demo/describe-person";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { demoActions } from "@/store/actions/demo";
import { useApp, useRules } from "@/store/hooks";
import { ui, useUi } from "@/store/ui-store";

/** One person of each kind first, so the differences are quick to compare. */
const first = ["cida", "mariana", "paulo", "rosa", "lucia", "davi"];
const rank = (p: Person) => (first.includes(p.personId) ? first.indexOf(p.personId) : 99);

/** Stands in for the login: test panel to see the app through other people's eyes. */
export function PersonaSheet() {
  const { personaOpen } = useUi();
  const { people, viewer, settings } = useApp();
  const ctx = useRules();
  const [restarting, setRestarting] = useState(false);
  const close = () => ui.set({ personaOpen: false });
  const list = people.filter((p) => p.active).sort((a, b) => rank(a) - rank(b) || byName(a, b));
  const tool =
    "h-12 w-full justify-start gap-3 rounded-xl bg-secondary px-4 text-base font-bold text-secondary-foreground hover:bg-secondary/80";
  return (
    <>
      <ContentSheet
        open={personaOpen}
        title="Modo de teste"
        description="Enquanto não há login, escolha com os olhos de quem ver o app. As pessoas são inventadas e tudo fica só neste aparelho."
        onClose={() => !restarting && close()}
      >
        <h3 className="mt-5 text-sm font-bold">Ver como</h3>
        <div className="-mx-2 mt-1" role="radiogroup" aria-label="Ver como">
          {list.map((p) => {
            const on = p.personId === viewer;
            return (
              <button
                key={p.personId}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  demoActions.viewAs(p.personId);
                  close();
                  toast(`Agora você vê como ${callName(p)}`);
                }}
                className="flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <PersonAvatar person={p} />
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold leading-tight">{p.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {describePerson(ctx, p, settings.newcomerTerm)}
                  </span>
                </span>
                {on && (
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                    <Check aria-hidden className="h-4 w-4" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <h3 className="mt-6 text-sm font-bold">Ferramentas</h3>
        <div className="mt-2 space-y-2">
          <Button asChild variant="ghost" className={tool}>
            <Link to="/entrar" onClick={close}>
              <DoorOpen aria-hidden className="h-5 w-5" />
              <span className="flex-1 text-left">Página de quem quer entrar</span>
              <ChevronRight aria-hidden className="h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className={tool}>
            <Link to="/comparar" onClick={close}>
              <ArrowLeftRight aria-hidden className="h-5 w-5" />
              <span className="flex-1 text-left">Comparar: cancelar presença</span>
              <ChevronRight aria-hidden className="h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className={tool}>
            <Link to="/design-system" onClick={close}>
              <Palette aria-hidden className="h-5 w-5" />
              <span className="flex-1 text-left">Guia visual</span>
              <ChevronRight aria-hidden className="h-5 w-5" />
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            className={tool}
            onClick={() => setRestarting(true)}
          >
            <RotateCcw aria-hidden className="h-5 w-5" />
            Recomeçar o exemplo
          </Button>
        </div>
      </ContentSheet>
      <Confirm
        open={restarting}
        title="Recomeçar o exemplo?"
        body="Tudo o que você criou ou mudou neste aparelho é apagado, e o exemplo volta ao início."
        action="Recomeçar"
        danger
        onCancel={() => setRestarting(false)}
        onConfirm={() => {
          demoActions.restart();
          setRestarting(false);
          close();
          toast("Exemplo recomeçado");
        }}
      />
    </>
  );
}
