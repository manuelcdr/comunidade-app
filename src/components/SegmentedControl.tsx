import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** One choice among two or three short options, side by side. */
export function SegmentedControl<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: readonly { value: T; label: string; icon?: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-secondary p-1", className)}
    >
      {options.map(({ value: key, label: text, icon: Icon }) => (
        <button
          key={text}
          type="button"
          role="radio"
          aria-checked={value === key}
          onClick={() => onChange(key)}
          className={cn(
            "flex min-h-11 items-center justify-center gap-2 rounded-lg px-1 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
          )}
        >
          {Icon && <Icon aria-hidden className="h-4 w-4" />}
          {text}
        </button>
      ))}
    </div>
  );
}
