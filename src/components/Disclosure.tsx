import { useState, type ReactNode } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Soft accordion shared by cards and sheets: opening one never closes the others. */
export function Disclosure({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("border-t border-border/70", className)}>
      <Button
        type="button"
        variant="ghost"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="tap-target h-auto w-full justify-between rounded-none px-5 py-3 text-left text-sm font-bold text-foreground/80 hover:bg-transparent hover:text-foreground"
      >
        <span className="flex items-center gap-2.5">
          <Icon aria-hidden className="h-4 w-4 text-muted-foreground" />
          {label}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </Button>
      {open && (
        <div className="animate-in fade-in slide-in-from-top-1 px-5 pb-4 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}
