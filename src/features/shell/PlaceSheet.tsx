import { useRef, type ReactNode } from "react";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { useCloseSheet } from "@/features/shell/use-close-sheet";
import { cn } from "@/lib/utils";

/** How far up the finger goes before the sheet grows. */
const enough = 48;

/**
 * Sheet over Comunidade with an address of its own: the summary of a place. What asks for more room
 * (people, settings) makes it grow into an `InnerPage`, and going back shrinks it again.
 */
export function PlaceSheet({
  open,
  action,
  footer,
  className,
  children,
  onGrow,
}: {
  open: boolean;
  /** Gear, beside the X. */
  action?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
  /** Dragging it up opens the whole page. */
  onGrow?: () => void;
}) {
  const close = useCloseSheet();
  const start = useRef<number | null>(null);
  return (
    <Drawer
      standing
      addressed
      open={open}
      onOpenChange={(next) => !next && close()}
      autoFocus={false}
    >
      <DrawerContent
        action={action}
        className="mx-auto max-h-[94dvh] max-w-xl"
        {...(onGrow && {
          onPointerDownCapture: (e) => {
            start.current = e.clientY;
          },
          onPointerUpCapture: (e) => {
            if (start.current !== null && start.current - e.clientY > enough) onGrow();
            start.current = null;
          },
        })}
      >
        <div
          className={cn(
            "min-h-0 overflow-y-auto overscroll-contain px-5 pt-3",
            footer ? "pb-6" : "pb-[max(1.5rem,env(safe-area-inset-bottom))]",
            className,
          )}
        >
          {children}
        </div>
        {footer}
      </DrawerContent>
    </Drawer>
  );
}
