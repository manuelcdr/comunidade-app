/** Parts shared by the sheet of a group and the one of the whole community. */
import type { ReactNode } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { ChevronRight, Settings, type LucideIcon } from "lucide-react";
import type { GroupState } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { GroupIcon } from "@/features/groups/GroupIcon";

type Target = Pick<LinkProps, "to" | "params">;

/** What a link of the sheet leads to takes the whole screen. */
const grows = { grewFrom: "place" } as const;

/** Gear on the top of the sheet, for whoever may configure the place. */
export function ManageLink({ label, ...target }: Target & { label: string }) {
  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="h-11 w-11 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
    >
      <Link {...target} state={grows} aria-label={label}>
        <Settings aria-hidden className="h-5 w-5" />
      </Link>
    </Button>
  );
}

/** Symbol, name and description, centered. */
export function ProfileHeader({
  group,
  shield,
  note,
}: {
  group: GroupState;
  shield?: boolean;
  note?: string | false;
}) {
  return (
    <div className="text-center">
      <div className="flex justify-center">
        <GroupIcon group={group} size="lg" shield={Boolean(shield)} />
      </div>
      <DrawerTitle className="mt-3 font-display text-2xl font-semibold leading-tight">
        {group.name}
      </DrawerTitle>
      <DrawerDescription className="mt-1 text-base leading-relaxed text-muted-foreground">
        {group.description}
      </DrawerDescription>
      {note && (
        <p className="mt-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {note}
        </p>
      )}
    </div>
  );
}

/** Row that leads to a list ("Pessoas · 12"). */
export function ProfileLink({
  icon: Icon,
  children,
  ...target
}: Target & { icon: LucideIcon; children: ReactNode }) {
  return (
    <Button
      asChild
      variant="ghost"
      className="mt-3 h-12 w-full justify-between rounded-xl bg-secondary px-4 text-base font-bold text-secondary-foreground hover:bg-secondary/80"
    >
      <Link {...target} state={grows}>
        <span className="flex items-center gap-2">
          <Icon className="h-5 w-5" aria-hidden />
          <span>{children}</span>
        </span>
        <ChevronRight className="h-5 w-5" aria-hidden />
      </Link>
    </Button>
  );
}
