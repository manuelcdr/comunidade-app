import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { sheetOf } from "@/lib/page-path";

/** Half-width shortcut to a resource of the community; alone in its line, it takes all of it. */
export function ShortcutTile({
  icon: Icon,
  title,
  detail,
  waiting = 0,
  to,
}: {
  icon: LucideIcon;
  title: string;
  detail: string;
  /** How many wait for this person; takes the place of the detail. */
  waiting?: number;
  to: string;
}) {
  return (
    <Button
      asChild
      variant="ghost"
      className="h-auto min-w-0 flex-col items-start gap-2 whitespace-normal rounded-2xl border border-border/80 bg-card px-4 py-3 text-left shadow-sm last:odd:col-span-full hover:bg-card hover:ring-1 hover:ring-border focus-visible:ring-2"
    >
      <Link to={to} {...(sheetOf(to) && { state: { over: true } })}>
        <Icon aria-hidden className="!size-6 text-primary" />
        <span className="w-full min-w-0">
          <span className="block text-base font-extrabold leading-tight">{title}</span>
          <span
            className={cn(
              "mt-0.5 block truncate text-sm font-semibold",
              waiting ? "text-primary" : "text-muted-foreground",
            )}
          >
            {waiting ? `${waiting} esperando` : detail}
          </span>
        </span>
      </Link>
    </Button>
  );
}
