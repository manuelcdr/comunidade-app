import { Check, HandCoins } from "lucide-react";
import { cn } from "@/lib/utils";

/** Large on/off mark with icon and text, so it never depends on color alone. */
export function MarkButton({
  on,
  label,
  onLabel,
  money,
  name,
  onToggle,
}: {
  on: boolean;
  label: string;
  onLabel: string;
  /** Coins in place of the empty square. */
  money?: boolean;
  /** Whose mark it is, read aloud before the label. */
  name: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${name}: ${on ? onLabel : label}`}
      onClick={onToggle}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        on
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-card text-foreground/80",
      )}
    >
      {on ? (
        <Check aria-hidden className="h-4 w-4" strokeWidth={3} />
      ) : money ? (
        <HandCoins aria-hidden className="h-4 w-4 text-muted-foreground" />
      ) : (
        <span aria-hidden className="h-4 w-4 rounded border-2 border-selection-border" />
      )}
      {on ? onLabel : label}
    </button>
  );
}
