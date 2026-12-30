import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Small number changed with two large buttons. */
export function Stepper({
  value,
  min = 1,
  max = 20,
  label,
  onChange,
}: {
  value: number;
  min?: number;
  max?: number;
  label: string;
  onChange: (value: number) => void;
}) {
  const round =
    "h-11 w-11 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80";
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Diminuir"
        className={round}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus aria-hidden className="h-4 w-4" />
      </Button>
      <output className="w-8 text-center text-lg font-extrabold" aria-live="polite">
        {value}
      </output>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Aumentar"
        className={round}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus aria-hidden className="h-4 w-4" />
      </Button>
    </div>
  );
}
