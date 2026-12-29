import { Check, ChevronRight } from "lucide-react";
import type { GroupState } from "@/lib/group-rules";
import { colorSolid } from "@/lib/group-presentation";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { Button } from "@/components/ui/button";

/** Solid group symbol, shared by the list and the group profile. */
export function GroupIcon({
  group,
  size = "md",
}: {
  group: Pick<GroupState, "icon" | "color">;
  size?: "sm" | "md" | "lg";
}) {
  const box =
    size === "lg"
      ? "h-20 w-20 rounded-2xl"
      : size === "sm"
        ? "h-8 w-8 rounded-lg"
        : "h-11 w-11 rounded-xl";
  const glyph =
    size === "lg"
      ? "h-12 w-12 text-5xl"
      : size === "sm"
        ? "h-5 w-5 text-xl"
        : "h-7 w-7 text-[28px]";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center ${box} ${colorSolid[group.color]}`}
    >
      <SymbolGlyph symbol={group.icon} className={glyph} />
    </span>
  );
}

export function GroupCard({
  group,
  participates,
  onOpen,
}: {
  group: GroupState;
  participates?: boolean;
  onOpen: (group: GroupState) => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => onOpen(group)}
      aria-label={`Abrir ${group.name}`}
      aria-haspopup="dialog"
      className="tap-target h-auto min-h-16 w-full justify-start gap-3 whitespace-normal rounded-2xl border border-border/80 bg-card px-4 py-3 text-left shadow-sm hover:bg-card hover:ring-1 hover:ring-border focus-visible:ring-2"
    >
      <GroupIcon group={group} />
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-extrabold leading-tight text-foreground">
          {group.name}
        </span>
        {participates && group.id !== "comunidade" && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-accent">
            <Check aria-hidden className="!size-3.5" />
            Você participa
          </span>
        )}
      </span>
      <ChevronRight aria-hidden className="!size-5 shrink-0 text-muted-foreground" />
    </Button>
  );
}
