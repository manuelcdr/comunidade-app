/** Parts shared by the profile of a group and the one of the whole community. */
import type { ReactNode } from "react";
import { ChevronRight, Settings, type LucideIcon } from "lucide-react";
import type { GroupState } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { GroupIcon } from "@/features/groups/GroupIcon";

/** Body of the sheet, with the gear on top when the person may configure it. */
export function ProfileLayout({
  manageLabel,
  onManage,
  footer,
  children,
}: {
  manageLabel: string;
  /** Without it there is no gear. */
  onManage: (() => void) | undefined;
  /** Main action, always in view. */
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative flex min-h-0 flex-col">
      {onManage && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={manageLabel}
          onClick={onManage}
          className="absolute right-3 top-1 z-10 h-11 w-11 rounded-full text-muted-foreground hover:text-foreground"
        >
          <Settings aria-hidden className="h-5 w-5" />
        </Button>
      )}
      <div className="min-h-0 overflow-y-auto px-6 pb-2 pt-4" data-vaul-no-drag>
        {children}
      </div>
      {footer ? (
        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">{footer}</div>
      ) : (
        <div className="pb-[max(1.25rem,env(safe-area-inset-bottom))]" />
      )}
    </div>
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
      <DrawerDescription className="mt-1 text-base leading-relaxed">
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

/** Row that opens a list ("Pessoas · 12"). */
export function ProfileLink({
  icon: Icon,
  children,
  onClick,
}: {
  icon: LucideIcon;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className="mt-3 h-12 w-full justify-between rounded-xl bg-secondary px-4 text-base font-bold text-secondary-foreground hover:bg-secondary/80"
    >
      <span className="flex items-center gap-2">
        <Icon className="h-5 w-5" aria-hidden />
        {children}
      </span>
      <ChevronRight className="h-5 w-5" aria-hidden />
    </Button>
  );
}
