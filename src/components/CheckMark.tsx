import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Mark of every choice: square for several, round for one. */
export function CheckMark({ on, round }: { on: boolean; round?: boolean }) {
  if (round)
    return (
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2",
          on ? "border-primary" : "border-selection-border",
        )}
      >
        {on && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
      </span>
    );
  return (
    <span
      aria-hidden
      className={cn(
        "grid h-6 w-6 shrink-0 place-items-center rounded-[7px] border-2",
        on
          ? "border-primary bg-primary text-selection-mark"
          : "border-selection-border bg-selection-surface",
      )}
    >
      {on && <Check className="h-4 w-4" strokeWidth={3} />}
    </span>
  );
}
