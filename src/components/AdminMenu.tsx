import type { LucideIcon } from "lucide-react";
import { Settings } from "lucide-react";
import { toast } from "sonner";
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
  /** Omit to show the "in preparation" notice. */
  onSelect?: () => void;
}

export const notReady = () => toast("Funcionalidade em preparação");

/** Discreet top-right gear that opens an overlay menu of admin actions. */
export function AdminMenu({ label, items }: { label: string; items: AdminMenuItem[] }) {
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
          <Settings aria-hidden className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={4}
        collisionPadding={12}
        className="z-[60] min-w-52 rounded-xl border-border p-1 shadow-md"
      >
        {items.map(({ label: itemLabel, icon: Icon, onSelect }) => (
          <DropdownMenuItem
            key={itemLabel}
            onSelect={onSelect ?? notReady}
            className="min-h-11 gap-3 rounded-lg px-3 text-sm font-semibold focus:bg-secondary focus:text-foreground"
          >
            <Icon aria-hidden className="h-4 w-4 text-muted-foreground" />
            {itemLabel}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
