import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** An amount in reais, as the person writes it. Read it with `parseMoney`. */
export function MoneyInput({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <div className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground"
      >
        R$
      </span>
      <Input
        inputMode="decimal"
        placeholder="0,00"
        {...props}
        className={cn("h-11 rounded-xl bg-card pl-10 text-base md:text-base", className)}
      />
    </div>
  );
}
