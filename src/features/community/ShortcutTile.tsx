import { ChevronRight, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Shortcut to a resource of the community: half the width, or a low row across the page. */
export function ShortcutTile({
  icon: Icon,
  title,
  detail,
  row,
  onOpen,
}: {
  icon: LucideIcon;
  title: string;
  detail: string;
  row?: boolean;
  onOpen: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-haspopup="dialog"
      onClick={onOpen}
      className={cn(
        "h-auto min-w-0 whitespace-normal rounded-2xl border border-border/80 bg-card px-4 py-3 text-left shadow-sm hover:bg-card hover:ring-1 hover:ring-border focus-visible:ring-2",
        row ? "gap-3" : "flex-col items-start gap-2",
      )}
    >
      <Icon aria-hidden className="!size-6 shrink-0 text-primary" />
      <span className="w-full min-w-0">
        <span className="block text-base font-extrabold leading-tight">{title}</span>
        <span className="mt-0.5 block truncate text-sm font-semibold text-muted-foreground">
          {detail}
        </span>
      </span>
      {row && <ChevronRight aria-hidden className="!size-5 shrink-0 text-muted-foreground" />}
    </Button>
  );
}
