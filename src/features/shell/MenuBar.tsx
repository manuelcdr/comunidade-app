import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** With more than this, the icon goes above the name and all of them have the same width. */
const INLINE = 2;

const look = {
  inline: {
    bar: "gap-1 rounded-full p-1.5",
    // Only the last one, Comunidade, never has a name given by the community.
    item: "h-11 gap-1.5 rounded-full px-3 text-xs last:shrink-0 min-[360px]:px-4 min-[360px]:text-sm sm:gap-2",
  },
  stacked: {
    bar: "w-full max-w-md rounded-[1.75rem] p-1",
    item: "h-[3.25rem] flex-1 basis-0 flex-col gap-0.5 rounded-3xl px-1 text-[0.625rem] leading-tight min-[360px]:px-1.5 min-[360px]:text-[0.6875rem] sm:text-xs",
  },
};

export interface MenuEntry {
  key: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
}

/** The pill of the bottom menu, also shown in the settings while it is being set up. */
export function MenuBar({
  items,
  children,
}: {
  items: MenuEntry[];
  /** The link or button of each item. */
  children: (item: MenuEntry, className: string, content: ReactNode) => ReactNode;
}) {
  const style = items.length > INLINE ? look.stacked : look.inline;
  return (
    <div
      className={cn(
        "pointer-events-auto flex min-w-0 items-center border border-border/80 bg-card/95 shadow-[0_8px_30px_oklch(0.35_0.05_50/0.14)] backdrop-blur",
        style.bar,
      )}
    >
      {items.map((item) =>
        children(
          item,
          cn(
            "inline-flex min-w-0 items-center justify-center whitespace-nowrap font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            style.item,
            item.active
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          ),
          <>
            <span aria-hidden className="grid h-6 place-items-center [&>svg]:size-[1.15rem]">
              {item.icon}
            </span>
            <span className="max-w-full truncate">{item.label}</span>
          </>,
        ),
      )}
    </div>
  );
}
