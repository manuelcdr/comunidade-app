import { Check, ChevronRight, Shield } from "lucide-react";
import { COMMUNITY } from "@/data/community";
import type { GroupState } from "@/lib/group-rules";
import { accessTexts, colorSolid, listText } from "@/lib/group-presentation";
import { useWords } from "@/lib/app-store";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { Button } from "@/components/ui/button";

/** Solid group symbol, shared by the list and the group profile. */
export function GroupIcon({
  group,
  size = "md",
  shield,
}: {
  group: Pick<GroupState, "icon" | "color">;
  size?: "sm" | "md" | "lg";
  /** Marks a group that gives accesses. Shown only to whoever controls them. */
  shield?: boolean;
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
      className={`relative grid shrink-0 place-items-center ${box} ${colorSolid[group.color]}`}
    >
      <SymbolGlyph symbol={group.icon} className={glyph} />
      {shield && (
        <span
          className={`absolute grid place-items-center rounded-full bg-foreground text-background ring-2 ring-card ${size === "lg" ? "-bottom-1.5 -right-1.5 h-8 w-8" : "-bottom-1 -right-1 h-5 w-5"}`}
        >
          <Shield className={size === "lg" ? "!size-4.5" : "!size-3"} strokeWidth={2.5} />
        </span>
      )}
    </span>
  );
}

export function GroupCard({
  group,
  participates,
  seeAccesses,
  onOpen,
}: {
  group: GroupState;
  participates?: boolean;
  /** The person controls accesses, so groups that give them are marked. */
  seeAccesses?: boolean;
  onOpen: (group: GroupState) => void;
}) {
  const texts = accessTexts(useWords());
  const powered = Boolean(seeAccesses && group.accesses.length);
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => onOpen(group)}
      aria-label={`Abrir ${group.name}`}
      aria-haspopup="dialog"
      className="tap-target h-auto min-h-16 w-full justify-start gap-3 whitespace-normal rounded-2xl border border-border/80 bg-card px-4 py-3 text-left shadow-sm hover:bg-card hover:ring-1 hover:ring-border focus-visible:ring-2"
    >
      <GroupIcon group={group} shield={powered} />
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-extrabold leading-tight text-foreground">
          {group.name}
        </span>
        {powered && (
          <span className="mt-0.5 block text-sm font-semibold leading-snug text-foreground/80">
            Dá acesso a: {listText(group.accesses.map((key) => texts[key].short))}
          </span>
        )}
        {participates && group.id !== COMMUNITY && (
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
