import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarHeart, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { basePage } from "@/lib/page-path";
import { cn } from "@/lib/utils";
import { useWords } from "@/store/hooks";

/** The two main pages, always within reach of the thumb. */
export function BottomNav() {
  const pathname = useRouterState({ select: (state) => basePage(state.location.pathname) });
  const items = [
    { id: "encontros", to: "/", label: useWords().Many, icon: CalendarHeart },
    { id: "comunidade", to: "/comunidade", label: "Comunidade", icon: Users },
  ] as const;

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="relative pointer-events-auto">
        <div className="flex items-center gap-1 rounded-full border border-border/80 bg-card/95 p-1.5 shadow-[0_8px_30px_oklch(0.35_0.05_50/0.14)] backdrop-blur">
          {items.map(({ id, to, label, icon: Icon }) => (
            <Button
              key={id}
              asChild
              variant="ghost"
              className={cn(
                "tap-target h-11 gap-1.5 rounded-full px-3 text-xs font-bold sm:gap-2 sm:px-4 sm:text-sm",
                pathname === to
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Link to={to} aria-current={pathname === to ? "page" : undefined}>
                <Icon aria-hidden className="h-[1.15rem] w-[1.15rem]" />
                <span>{label}</span>
              </Link>
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
