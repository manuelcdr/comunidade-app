import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import type { PlaceKey } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { CompleteProfile } from "@/features/people/CompleteProfile";
import { usePlaces } from "@/features/places/use-places";
import { InnerPage } from "@/features/shell/InnerPage";
import { cn } from "@/lib/utils";

/**
 * Screen of a resource. In the bottom menu it is a main page: no arrow, and the title scrolls away.
 * Out of it, it is opened from Comunidade, with the arrow to go back.
 */
export function PlaceFrame({
  place,
  parent = "/comunidade",
  title,
  quiet = false,
  action,
  top,
  back,
  children,
}: {
  place: PlaceKey;
  parent?: string;
  title: string;
  /** The content speaks for itself: in the menu, the title is only for screen readers. */
  quiet?: boolean;
  /** Right side of the title: a gear. */
  action?: ReactNode;
  /** Stays in view: tabs. */
  top?: ReactNode;
  /** Returns to an earlier view of the same screen. */
  back?: { label: string; onBack: () => void } | undefined;
  children: ReactNode;
}) {
  const { menu, home } = usePlaces();
  if (!menu.includes(place))
    return (
      <InnerPage parent={parent} title={title} action={action} top={top} back={back}>
        {children}
      </InnerPage>
    );
  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl pb-36">
      {quiet ? (
        <h1 className="sr-only">{title}</h1>
      ) : (
        <div
          className={cn(
            "flex min-h-[3.75rem] items-center justify-between gap-3 pt-4",
            back ? "px-4" : "px-5",
          )}
        >
          <div className="flex min-w-0 items-center gap-1">
            {back && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={back.label}
                className="-ml-2 h-11 w-11 shrink-0 rounded-full"
                onClick={back.onBack}
              >
                <ArrowLeft aria-hidden className="h-5 w-5" />
              </Button>
            )}
            <h1 className="min-w-0 break-words font-display text-2xl font-semibold leading-tight">
              {title}
            </h1>
          </div>
          {action}
        </div>
      )}
      {top && (
        <div className="sticky top-0 z-20 flow-root bg-background/95 pt-2 backdrop-blur typing:static">
          {top}
        </div>
      )}
      {place === home && !back && (
        <div className={cn("px-4 empty:hidden", quiet ? "pt-4" : "pt-2")}>
          <CompleteProfile />
        </div>
      )}
      {children}
    </main>
  );
}
