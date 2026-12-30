import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import type { Person } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { cn } from "@/lib/utils";
import { ui } from "@/store/ui-store";

/** Someone in a list. Touching it opens the profile. */
export function PersonRow({
  person,
  detail,
  large,
  badge,
  chevron = true,
  reference,
  className,
}: {
  person: Person;
  detail?: ReactNode;
  /** Name in evidence, for short lists. */
  large?: boolean;
  badge?: ReactNode;
  chevron?: boolean;
  /** Presented as someone to talk to (responsible), so the WhatsApp is always shown. */
  reference?: boolean;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-label={`Ver perfil de ${person.name}`}
      className={cn(
        "h-auto min-h-14 w-full min-w-0 flex-1 justify-start gap-3 rounded-xl px-2 text-left",
        className,
      )}
      onClick={() => ui.openPerson({ personId: person.personId, reference })}
    >
      <PersonAvatar person={person} />
      <span className="min-w-0 flex-1 whitespace-normal">
        <span
          className={cn(
            "block",
            large ? "text-base font-bold leading-tight" : "text-sm font-semibold",
          )}
        >
          {person.name}
        </span>
        {detail && (
          <span
            className={cn("block font-normal text-muted-foreground", large ? "text-sm" : "text-xs")}
          >
            {detail}
          </span>
        )}
      </span>
      {badge}
      {chevron && <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />}
    </Button>
  );
}
