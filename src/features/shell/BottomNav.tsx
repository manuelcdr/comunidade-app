import { Link, useRouterState } from "@tanstack/react-router";
import type { PlaceKey } from "@/domain/types";
import { usePlaces } from "@/features/places/use-places";
import { MenuBar } from "@/features/shell/MenuBar";
import { menuEntries } from "@/features/shell/menu-entries";
import { basePage, placeAt, placePath } from "@/lib/page-path";
import { useApp } from "@/store/hooks";

/** What the community chose and Comunidade, always within reach of the thumb. */
export function BottomNav() {
  const active = useRouterState({
    select: (state) => placeAt(basePage(state.location.pathname)) ?? "community",
  });
  const app = useApp();
  const { menu } = usePlaces();
  // The menu belongs to the community: showing another one while it loads would only confuse.
  // With a single page there is nowhere to go.
  if (!app.ready || !menu.length) return null;
  return (
    <nav
      aria-label="Menu principal"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-1 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <MenuBar items={menuEntries(app, menu, active)}>
        {({ key, active: current }, className, content) => (
          <Link
            key={key}
            to={key === "community" ? "/comunidade" : placePath(key as PlaceKey, true)}
            aria-current={current ? "page" : undefined}
            className={className}
          >
            {content}
          </Link>
        )}
      </MenuBar>
    </nav>
  );
}
