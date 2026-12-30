import { Check, ChevronRight } from "lucide-react";
import { listText } from "@/domain/text";
import { COMMUNITY, type GroupState } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { accessTexts } from "@/features/groups/access-texts";
import { GroupIcon } from "@/features/groups/GroupIcon";
import { useWords } from "@/store/hooks";

/** A group in the list of the community. */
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
