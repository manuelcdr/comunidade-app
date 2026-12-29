import { HeartHandshake } from "lucide-react";
import { community, member } from "@/data/community";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <HeartHandshake aria-hidden className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold leading-tight tracking-tight">
              {community.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {community.neighborhood} · Olá, {member.name}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Meu perfil"
          className="h-10 w-10 shrink-0 rounded-full bg-secondary text-sm font-extrabold text-secondary-foreground hover:bg-secondary"
        >
          {member.initials}
        </Button>
      </div>
    </header>
  );
}
