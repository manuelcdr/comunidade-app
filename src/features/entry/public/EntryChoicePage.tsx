import { Link } from "@tanstack/react-router";
import { ChevronRight, HandHeart, UserCheck } from "lucide-react";
import type { EntryKind } from "@/domain/types";
import { TestNotice } from "@/features/demo/TestNotice";
import { EntryPage } from "@/features/entry/public/EntryPage";
import { PublicPage } from "@/features/entry/public/PublicPage";
import { useApp } from "@/store/hooks";

const choices = [
  {
    kind: "welcome",
    to: "/quero-conhecer",
    icon: HandHeart,
    title: "Sim, é a primeira vez",
  },
  {
    kind: "registration",
    to: "/ja-participo",
    icon: UserCheck,
    title: "Não, já participo",
  },
] as const satisfies { kind: EntryKind; to: string; icon: unknown; title: string }[];

/** General link: asks which way in, or goes straight to the only one the community uses. */
export function EntryChoicePage() {
  const { settings, entrySetup, ready } = useApp();
  const open = choices.filter((c) => settings.modules[c.kind]);
  if (ready && open.length < 2) return <EntryPage kind={open[0]?.kind ?? "welcome"} />;
  return (
    <PublicPage>
      <div className="space-y-3 overflow-y-auto p-4 animate-in fade-in duration-300 motion-reduce:animate-none">
        <TestNotice />
        <h1 className="pb-2 pt-3 font-display text-3xl font-semibold leading-tight">
          É sua primeira vez?
        </h1>
        {open.map(({ kind, to, icon: Icon, title }) => (
          <Link
            key={kind}
            to={to}
            className="flex min-h-20 items-center gap-4 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon aria-hidden className="h-7 w-7 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold leading-tight">{title}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {entrySetup[kind].invite}
              </span>
            </span>
            <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </PublicPage>
  );
}
