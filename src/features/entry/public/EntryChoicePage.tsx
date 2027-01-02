import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { openWays } from "@/domain/entry-ways";
import { TestNotice } from "@/features/demo/TestNotice";
import { EntryPage } from "@/features/entry/public/EntryPage";
import { PublicPage } from "@/features/entry/public/PublicPage";
import { useApp } from "@/store/hooks";

/** General link: the ways in, as the community named them, or straight to the only one. */
export function EntryChoicePage() {
  const app = useApp();
  const open = openWays(app);
  if (app.ready && open.length < 2) return <EntryPage id={open[0]?.id} />;
  return (
    <PublicPage>
      <div className="space-y-3 overflow-y-auto p-4 animate-in fade-in duration-300 motion-reduce:animate-none">
        <TestNotice />
        <h1 className="pb-2 pt-3 font-display text-3xl font-semibold leading-tight">
          Por onde começamos?
        </h1>
        {open.map((way) => (
          <Link
            key={way.id}
            to="/entrar/$forma"
            params={{ forma: way.id }}
            className="flex min-h-20 items-center gap-4 rounded-2xl border border-border/80 bg-card px-5 py-3 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold leading-tight">{way.name}</span>
              {way.title !== way.name && (
                <span className="mt-0.5 block text-sm text-muted-foreground">{way.title}</span>
              )}
            </span>
            <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </PublicPage>
  );
}
