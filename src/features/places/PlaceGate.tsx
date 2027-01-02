import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { canOpenPlace } from "@/domain/places";
import type { PlaceKey } from "@/domain/types";
import { LoadingCards } from "@/components/LoadingCards";
import { places } from "@/features/places/places";
import { useRightAddress } from "@/features/places/use-right-address";
import { PageGate } from "@/features/shell/InnerPage";
import { isMainPage } from "@/lib/page-path";
import { useApp, useRules } from "@/store/hooks";

/** Opens the screen of a resource only for whoever may see it, in either of its addresses. */
export function PlaceGate({
  place,
  parent = "/comunidade",
  children,
}: {
  place: PlaceKey;
  parent?: string;
  children?: ReactNode;
}) {
  const app = useApp();
  const ctx = useRules();
  const main = useRouterState({ select: (state) => isMainPage(state.location.pathname) });
  useRightAddress();
  const allowed = canOpenPlace(app.settings, ctx, place);
  if (main) return app.ready ? allowed && children : <MainLoading />;
  return (
    <PageGate parent={parent} title={places[place].title(app)} allowed={allowed}>
      {children}
    </PageGate>
  );
}

/** Main page while the data is not there. */
export const MainLoading = () => (
  <main className="mx-auto w-full max-w-xl px-4 pt-4">
    <LoadingCards label="Carregando" count={2} className="mt-4 space-y-4" cardClassName="h-56" />
  </main>
);
