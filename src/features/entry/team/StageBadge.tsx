import type { Tone } from "@/features/entry/stage-texts";
import { cn } from "@/lib/utils";

const tones: Record<Tone, string> = {
  warm: "bg-primary/15 text-foreground",
  good: "bg-accent/15 text-foreground",
  quiet: "bg-secondary text-secondary-foreground",
};

export function StageBadge({ tone, children }: { tone: Tone; children: string }) {
  return (
    <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-bold", tones[tone])}>
      {children}
    </span>
  );
}
