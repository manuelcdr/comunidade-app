import type { ReactNode } from "react";

/** Fixed area for the actions of a sheet, above the safe area of the telephone. */
export function SheetFooter({ children }: { children: ReactNode }) {
  return (
    <div
      className="shrink-0 border-t border-border bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_12px_-10px_hsl(0_0%_0%/0.25)]"
      data-vaul-no-drag
    >
      {children}
    </div>
  );
}
