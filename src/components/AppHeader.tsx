import { CommunityMark } from "@/components/CommunityMark";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Button } from "@/components/ui/button";
import { findPerson, useApp } from "@/lib/app-store";
import { callName } from "@/lib/people";
import { ui } from "@/lib/ui-store";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const { settings, people, viewer, ready } = useApp();
  const me = findPerson(people, viewer);
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur">
      <div
        className={cn(
          "mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3 transition-opacity duration-200",
          !ready && "opacity-0",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <CommunityMark settings={settings} />
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold leading-tight tracking-tight">
              {settings.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {[settings.tagline, me && `Olá, ${callName(me)}`].filter(Boolean).join(" · ")}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Meu perfil"
          onClick={() => ui.set({ profileOpen: true })}
          className="h-11 w-11 shrink-0 rounded-full p-0 hover:bg-transparent"
        >
          {me && <PersonAvatar person={me} />}
        </Button>
      </div>
    </header>
  );
}
