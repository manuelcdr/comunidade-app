import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Mark of a line: small to the eye, so the name has room, and 44px tall to the finger. Square,
 * check and text say it too, so it never depends on color alone.
 */
export function MarkButton({
  state,
  label,
  spoken,
  opens,
  onPress,
}: {
  /** `partial`: started, but something is still missing. */
  state: "off" | "partial" | "on";
  label: string;
  /** Whose mark it is and what it says, read aloud. */
  spoken: string;
  /** Opens the details in place of switching on and off. */
  opens?: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={spoken}
      {...(opens ? { "aria-haspopup": "dialog" } : { "aria-pressed": state === "on" })}
      onClick={onPress}
      className="group flex h-11 shrink-0 items-center focus-visible:outline-none"
    >
      <span
        className={cn(
          "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-sm font-bold transition-colors group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2",
          state === "on" && "border-accent bg-accent text-accent-foreground",
          state === "partial" && "border-grp-convivencia bg-grp-convivencia/15 text-foreground",
          state === "off" && "border-border bg-card text-foreground/80",
        )}
      >
        {state === "on" && <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={3} />}
        {state === "off" && (
          <span
            aria-hidden
            className="h-3.5 w-3.5 rounded-[4px] border-2 border-selection-border"
          />
        )}
        {label}
      </span>
    </button>
  );
}
