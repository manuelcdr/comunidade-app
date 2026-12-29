import { Lock, LockOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function OpenClosedToggle({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (open: boolean) => void;
}) {
  const options = [
    { open: true, label: "Aberto", Icon: LockOpen },
    { open: false, label: "Fechado", Icon: Lock },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Confirmações de presença"
      className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1"
    >
      {options.map(({ open, label, Icon }) => (
        <Button
          variant="ghost"
          key={label}
          type="button"
          role="radio"
          aria-checked={value === open}
          onClick={() => onChange(open)}
          className={cn(
            "flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-bold transition-colors",
            value === open
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon aria-hidden className="h-4 w-4" />
          {label}
        </Button>
      ))}
    </div>
  );
}
