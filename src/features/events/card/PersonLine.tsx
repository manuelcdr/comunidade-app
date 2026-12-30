import type { EventContact, Person } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/people/PersonAvatar";

/** Someone inside the card, in one or two short lines. */
export function PersonLine({
  person,
  detail,
  onOpen,
}: {
  person: Person | EventContact;
  detail?: string | undefined;
  onOpen: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onOpen}
      className="tap-target h-auto w-full justify-start gap-3 rounded-xl p-1 text-left hover:bg-secondary/60"
      aria-label={`Ver perfil de ${person.name}`}
    >
      <PersonAvatar person={person} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-foreground">{person.name}</span>
        {detail && <span className="block truncate text-xs text-muted-foreground">{detail}</span>}
      </span>
    </Button>
  );
}
