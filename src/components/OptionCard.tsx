import type { ReactNode } from "react";
import { CheckMark } from "@/components/CheckMark";
import { cn } from "@/lib/utils";

/** Large option with title and explanation: one choice (radio) or several (checkbox). */
export function OptionCard({
  on,
  title,
  help,
  multiple,
  disabled,
  icon,
  onSelect,
}: {
  on: boolean;
  title: ReactNode;
  help?: ReactNode;
  multiple?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={on}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex min-h-12 w-full items-start gap-3 rounded-xl border p-3 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-55",
        on ? "border-primary bg-primary/5" : "border-border bg-card",
        icon && "items-center",
      )}
    >
      <CheckMark on={on} round={!multiple} />
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{title}</span>
        {help && <span className="block text-muted-foreground">{help}</span>}
      </span>
    </button>
  );
}
