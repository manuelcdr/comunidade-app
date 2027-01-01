import type { ReactNode } from "react";
import { LoadingCards } from "@/components/LoadingCards";
import { CommunityMark } from "@/features/community/CommunityMark";
import { useApp } from "@/store/hooks";

/**
 * Page for whoever is not in the app yet: only the name of the community around it. It has the
 * height of the screen and what is inside scrolls, so header and buttons never move.
 */
export function PublicPage({ children }: { children: ReactNode }) {
  const { settings, ready } = useApp();
  return (
    <div className="flex h-dvh min-h-[30rem] flex-col typing-fits:min-h-0">
      <header className="shrink-0 border-b border-border/70 typing-fits:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-3">
          {ready && <CommunityMark settings={settings} />}
          <div className="min-h-11 min-w-0 content-center">
            {ready && (
              <>
                <p className="truncate font-display text-lg font-semibold leading-tight tracking-tight">
                  {settings.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{settings.tagline}</p>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col">
        {ready ? (
          children
        ) : (
          <LoadingCards
            label="Carregando"
            count={2}
            className="space-y-4 p-4"
            cardClassName="h-40"
          />
        )}
      </main>
    </div>
  );
}
