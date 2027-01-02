import type { Ref } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** The search box of every list. The label is also the hint shown while it is empty. */
export function SearchField({
  label,
  hint = label,
  value,
  onChange,
  className,
  ref,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  ref?: Ref<HTMLInputElement>;
}) {
  return (
    <div className={cn("relative shrink-0 typing:mt-3", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={ref}
        type="search"
        aria-label={label}
        placeholder={hint}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl bg-card pl-9 text-base md:text-base"
      />
    </div>
  );
}
