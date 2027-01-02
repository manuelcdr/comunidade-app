import { Link } from "@tanstack/react-router";
import { ChevronRight, CircleUserRound } from "lucide-react";
import { findPerson } from "@/domain/people";
import { Button } from "@/components/ui/button";
import { CommunityMark } from "@/features/community/CommunityMark";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { cn } from "@/lib/utils";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/**
 * Title of the Comunidade page, which scrolls away with it. The name leads to what is opened now and
 * then ("Toda a comunidade") and the picture to the own profile, so neither takes room from the rest.
 */
export function CommunityHeading() {
  const { settings, people, viewer, ready } = useApp();
  const me = findPerson(people, viewer);
  // The arrow goes with the last word, never alone to the next line.
  const cut = settings.name.lastIndexOf(" ") + 1;
  return (
    <div
      className={cn(
        "mb-4 flex items-center justify-between gap-3 transition-opacity duration-200",
        !ready && "opacity-0",
      )}
    >
      <Link
        to="/comunidade/geral"
        state={{ over: true }}
        className="tap-target flex min-h-11 min-w-0 items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <CommunityMark settings={settings} />
        <span className="min-w-0">
          <h1 className="break-words font-display text-xl font-semibold leading-tight tracking-tight">
            {settings.name.slice(0, cut)}
            <span className="inline-flex max-w-full items-center gap-0.5">
              <span className="min-w-0 break-words">{settings.name.slice(cut)}</span>
              <ChevronRight aria-hidden className="h-4.5 w-4.5 shrink-0 text-muted-foreground" />
            </span>
          </h1>
          {settings.tagline && (
            <span className="block text-sm text-muted-foreground">{settings.tagline}</span>
          )}
          <span className="sr-only">Ver responsáveis e contato</span>
        </span>
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-haspopup="dialog"
        aria-label="Meu perfil"
        className="tap-target h-11 w-11 shrink-0 rounded-full p-0"
        onClick={() => ui.set({ profileOpen: true })}
      >
        {me ? (
          <PersonAvatar person={me} className="h-11 w-11" />
        ) : (
          <CircleUserRound aria-hidden className="!size-7 text-muted-foreground" />
        )}
      </Button>
    </div>
  );
}
