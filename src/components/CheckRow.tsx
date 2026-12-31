import type { ReactNode } from "react";
import { CheckMark } from "@/components/CheckMark";
import { cn } from "@/lib/utils";

/** One thing to agree with or to confirm, in the middle of a form. */
export function CheckRow({
  checked,
  children,
  framed,
  onChange,
}: {
  checked: boolean;
  children: ReactNode;
  /** In a card, for what needs attention. */
  framed?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex min-h-11 w-full items-center gap-3 rounded-xl text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        framed && "items-start border border-border bg-card p-3",
      )}
    >
      <CheckMark on={checked} />
      <span className={cn("min-w-0 flex-1", framed && "pt-0.5")}>{children}</span>
    </button>
  );
}
