import { Link, type LinkProps } from "@tanstack/react-router";
import { Check, ChevronRight } from "lucide-react";
import { countText, listText } from "@/domain/text";
import { COMMUNITY, type GroupState } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { useAccessTexts } from "@/features/groups/access-texts";
import { GroupIcon } from "@/features/groups/GroupIcon";

/** A group in the list of the community. Opens its sheet. */
export function GroupCard({
  group,
  participates,
  count,
  seeAccesses,
}: {
  group: GroupState;
  participates?: boolean;
  /** How many people take part; only for whoever takes care of the group. */
  count?: number | undefined;
  /** The person controls accesses, so groups that give them are marked. */
  seeAccesses?: boolean;
}) {
  const texts = useAccessTexts();
  const target: LinkProps =
    group.id === COMMUNITY
      ? { to: "/comunidade/geral" }
      : { to: "/comunidade/grupos/$grupo", params: { grupo: group.id } };
  const powered = Boolean(seeAccesses && group.accesses.length);
  return (
    <Button
      asChild
      variant="ghost"
      className="tap-target h-auto min-h-16 w-full justify-start gap-3 whitespace-normal rounded-2xl border border-border/80 bg-card px-4 py-3 text-left shadow-sm hover:bg-card hover:ring-1 hover:ring-border focus-visible:ring-2"
    >
      <Link {...target} state={{ over: true }} aria-label={`Abrir ${group.name}`}>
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
          {(participates || count !== undefined) && (
            <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs font-bold">
              {count !== undefined && (
                <span className="text-muted-foreground">
                  {countText(count, "pessoa", "pessoas")}
                </span>
              )}
              {participates && (
                <span className="inline-flex items-center gap-1 text-accent">
                  <Check aria-hidden className="!size-3.5" />
                  Você participa
                </span>
              )}
            </span>
          )}
        </span>
        <ChevronRight aria-hidden className="!size-5 shrink-0 text-muted-foreground" />
      </Link>
    </Button>
  );
}
