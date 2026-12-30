import { Check } from "lucide-react";
import type { ColorKey } from "@/domain/types";
import { colorLabels, colorSolid } from "@/lib/colors";
import { cn } from "@/lib/utils";

const colors = Object.keys(colorSolid) as ColorKey[];

/** The fixed palette of groups and events. */
export function ColorPicker({
  value,
  onChange,
  className,
}: {
  value: ColorKey;
  onChange: (color: ColorKey) => void;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label="Cor" className={cn("flex flex-wrap gap-2", className)}>
      {colors.map((color) => {
        const on = value === color;
        return (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={colorLabels[color]}
            title={colorLabels[color]}
            onClick={() => onChange(color)}
            className={cn(
              "grid h-11 w-11 place-items-center rounded-full ring-offset-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              colorSolid[color],
              on && "ring-2 ring-foreground",
            )}
          >
            {on && <Check aria-hidden className="h-4 w-4" />}
          </button>
        );
      })}
    </div>
  );
}
