import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Replaces the main button when there is nothing to do. */
export function StatusBanner({
  icon: Icon,
  tone = "neutral",
  children,
}: {
  icon: LucideIcon;
  tone?: "neutral" | "good" | "bad";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-center text-sm font-bold",
        tone === "good" && "bg-accent/15 text-accent",
        tone === "bad" && "bg-destructive/12 text-destructive",
        tone === "neutral" && "bg-secondary text-muted-foreground",
      )}
    >
      <Icon aria-hidden className="h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
