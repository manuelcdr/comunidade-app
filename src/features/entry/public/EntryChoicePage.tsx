import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { isWayOpen } from "@/domain/entry";
import type { EntryKind } from "@/domain/types";
import { TestNotice } from "@/features/demo/TestNotice";
import { EntryPage } from "@/features/entry/public/EntryPage";
import { PublicPage } from "@/features/entry/public/PublicPage";
import { wayKinds, ways } from "@/features/entry/ways";
import { useApp } from "@/store/hooks";

const titles: Record<EntryKind, string> = {
  welcome: "Sim, é a primeira vez",
  registration: "Não, já participo",
};

/** General link: asks which way in, or goes straight to the only one the community uses. */
export function EntryChoicePage() {
  const app = useApp();
  const open = wayKinds.filter((kind) => isWayOpen(app, kind));
  if (app.ready && open.length < 2) return <EntryPage kind={open[0] ?? "welcome"} />;
  return (
    <PublicPage>
      <div className="space-y-3 overflow-y-auto p-4 animate-in fade-in duration-300 motion-reduce:animate-none">
        <TestNotice />
        <h1 className="pb-2 pt-3 font-display text-3xl font-semibold leading-tight">
          É sua primeira vez?
        </h1>
        {open.map((kind) => {
          const { icon: Icon, page } = ways[kind];
          return (
            <Link
              key={kind}
              to={`/${page}`}
              className="flex min-h-20 items-center gap-4 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon aria-hidden className="h-7 w-7 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-extrabold leading-tight">{titles[kind]}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {app.entrySetup[kind].invite}
                </span>
              </span>
              <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
            </Link>
          );
        })}
      </div>
    </PublicPage>
  );
}
