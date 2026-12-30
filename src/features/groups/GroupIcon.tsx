import { Shield } from "lucide-react";
import type { GroupState } from "@/domain/types";
import { cn } from "@/lib/utils";
import { SymbolTile } from "@/symbols/SymbolTile";

/** Symbol of the group; the shield marks a group that gives accesses. */
export function GroupIcon({
  group,
  size = "md",
  shield,
}: {
  group: Pick<GroupState, "icon" | "color">;
  size?: "sm" | "md" | "lg";
  /** Only for whoever controls accesses. */
  shield?: boolean;
}) {
  const large = size === "lg";
  return (
    <SymbolTile symbol={group.icon} color={group.color} size={size}>
      {shield && (
        <span
          className={cn(
            "absolute grid place-items-center rounded-full bg-foreground text-background ring-2 ring-card",
            large ? "-bottom-1.5 -right-1.5 h-8 w-8" : "-bottom-1 -right-1 h-5 w-5",
          )}
        >
          <Shield className={large ? "!size-4.5" : "!size-3"} strokeWidth={2.5} />
        </span>
      )}
    </SymbolTile>
  );
}
