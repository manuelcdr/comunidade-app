import type { ReactNode } from "react";
import type { ColorKey, SymbolValue } from "@/domain/types";
import { colorSolid } from "@/lib/colors";
import { cn } from "@/lib/utils";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";

const sizes = {
  sm: { box: "h-8 w-8 rounded-lg", glyph: "h-5 w-5 text-xl" },
  md: { box: "h-11 w-11 rounded-xl", glyph: "h-7 w-7 text-[28px]" },
  lg: { box: "h-20 w-20 rounded-2xl", glyph: "h-12 w-12 text-5xl" },
};

/** Symbol over a solid square of its color: groups, events and templates. */
export function SymbolTile({
  symbol,
  color,
  size = "md",
  children,
}: {
  symbol: SymbolValue;
  color: ColorKey;
  size?: keyof typeof sizes;
  /** Mark over the corner. */
  children?: ReactNode;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid shrink-0 place-items-center",
        sizes[size].box,
        colorSolid[color],
      )}
    >
      <SymbolGlyph symbol={symbol} className={sizes[size].glyph} />
      {children}
    </span>
  );
}
