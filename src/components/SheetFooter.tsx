import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Actions of a sheet or of a page, always in view, above the safe area of the telephone. */
export function SheetFooter({
  aside,
  children,
}: {
  /** Nothing to do with what is being written (a search): gives its place to the list. */
  aside?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "shrink-0 in-page:sticky in-page:bottom-0 in-page:z-10 in-page:keyboard-over:bottom-[var(--keyboard)] border-t border-border bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_12px_-10px_hsl(0_0%_0%/0.25)] typing:py-2",
        aside && "typing:hidden",
      )}
      data-vaul-no-drag
    >
      {children}
    </div>
  );
}
