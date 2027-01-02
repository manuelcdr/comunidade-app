import type { LucideIcon } from "lucide-react";
import { Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface AdminMenuItem {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  /** Removes or interrupts something: shown apart, in red. */
  danger?: boolean;
}

/** `condition && item`: what does not apply is left out. */
export type AdminMenuItems = (AdminMenuItem | false)[];

/** Discreet top-right gear that opens an overlay menu of admin actions. */
export function AdminMenu({
  label,
  icon: TriggerIcon = Settings,
  items: given,
}: {
  label: string;
  /** Three dots for what may be done with a line of a list. */
  icon?: LucideIcon;
  /** No items, no gear. */
  items: AdminMenuItems;
}) {
  const items = given.filter((item) => item !== false);
  if (items.length === 0) return null;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={label}
          className="h-11 w-11 shrink-0 rounded-full text-muted-foreground hover:text-foreground data-[state=open]:bg-secondary data-[state=open]:text-foreground"
        >
          <TriggerIcon aria-hidden className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={4}
        collisionPadding={12}
        className="z-[60] min-w-52 rounded-xl border-border p-1 shadow-md"
      >
        {items.map(({ label: itemLabel, icon: Icon, onSelect, danger }) => (
          <DropdownMenuItem
            key={itemLabel}
            onSelect={onSelect}
            className={cn(
              "min-h-11 gap-3 rounded-lg px-3 text-sm font-semibold focus:bg-secondary focus:text-foreground",
              danger && "text-destructive focus:text-destructive",
            )}
          >
            <Icon
              aria-hidden
              className={cn("h-4 w-4", danger ? "text-destructive" : "text-muted-foreground")}
            />
            {itemLabel}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
