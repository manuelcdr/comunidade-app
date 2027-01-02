import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarHeart, CircleUserRound, Users } from "lucide-react";
import { findPerson } from "@/domain/people";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { basePage } from "@/lib/page-path";
import { cn } from "@/lib/utils";
import { useApp, useWords } from "@/store/hooks";
import { ui } from "@/store/ui-store";

const itemStyle =
  "h-11 min-w-0 shrink gap-1 rounded-full px-2 text-xs font-bold min-[360px]:gap-1.5 min-[360px]:px-3 sm:gap-2 sm:px-4 sm:text-sm";
const idle = "text-muted-foreground hover:text-foreground";

/** The two main pages and the own profile, always within reach of the thumb. */
export function BottomNav() {
  const pathname = useRouterState({ select: (state) => basePage(state.location.pathname) });
  const { people, viewer, ready } = useApp();
  const me = ready ? findPerson(people, viewer) : undefined;
  const pages = [
    { id: "encontros", to: "/", label: useWords().Many, icon: CalendarHeart },
    { id: "comunidade", to: "/comunidade", label: "Comunidade", icon: Users },
  ] as const;

  return (
    <nav
      aria-label="Menu principal"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-1 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto flex min-w-0 items-center rounded-full border border-border/80 bg-card/95 p-1 min-[360px]:gap-1 min-[360px]:p-1.5 shadow-[0_8px_30px_oklch(0.35_0.05_50/0.14)] backdrop-blur">
        {pages.map(({ id, to, label, icon: Icon }) => (
          <Button
            key={id}
            asChild
            variant="ghost"
            className={cn(
              itemStyle,
              // A community may call its events by a long name.
              id === "comunidade" && "shrink-0",
              pathname === to ? "bg-primary text-primary-foreground" : idle,
            )}
          >
            <Link to={to} aria-current={pathname === to ? "page" : undefined}>
              <Icon aria-hidden className="h-[1.15rem] w-[1.15rem]" />
              <span className="truncate">{label}</span>
            </Link>
          </Button>
        ))}
        <Button
          type="button"
          variant="ghost"
          aria-haspopup="dialog"
          aria-label="Meu perfil"
          className={cn(itemStyle, "shrink-0", idle)}
          onClick={() => ui.set({ profileOpen: true })}
        >
          {me ? (
            <PersonAvatar person={me} size="xs" />
          ) : (
            <CircleUserRound aria-hidden className="!size-6" />
          )}
          <span>Perfil</span>
        </Button>
      </div>
    </nav>
  );
}
