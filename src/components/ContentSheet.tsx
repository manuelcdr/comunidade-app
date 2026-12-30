import type { ReactNode } from "react";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

/** Sheet to read and choose, with no form: grows with the content up to almost the whole screen. */
export function ContentSheet({
  open = true,
  eyebrow,
  title,
  description,
  hideDescription,
  className,
  children,
  onClose,
}: {
  open?: boolean;
  eyebrow?: string | undefined;
  title: ReactNode;
  description: ReactNode;
  /** The title says it all: the description is only read aloud. */
  hideDescription?: boolean;
  /** Space between the parts ("space-y-5"). */
  className?: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerContent className="mx-auto max-h-[94dvh] max-w-xl">
        <div
          className={cn(
            "min-h-0 overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3",
            className,
          )}
          data-vaul-no-drag
        >
          <div>
            {eyebrow && (
              <p className="truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {eyebrow}
              </p>
            )}
            <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
              {title}
            </DrawerTitle>
            <DrawerDescription className={hideDescription ? "sr-only" : "mt-1"}>
              {description}
            </DrawerDescription>
          </div>
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
