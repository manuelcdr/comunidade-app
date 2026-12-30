import type { SymbolValue } from "@/domain/types";
import { cn } from "@/lib/utils";
import { iconByName } from "@/symbols/catalog";

/** Renders a duotone catalog icon (currentColor, original opacity layers) or a native emoji. */
export function SymbolGlyph({
  symbol,
  className,
  label,
}: {
  symbol: SymbolValue;
  className?: string;
  label?: string;
}) {
  const a11y = label
    ? { role: "img" as const, "aria-label": label }
    : { "aria-hidden": true as const };
  if (symbol.kind === "emoji")
    return (
      <span
        {...a11y}
        className={cn("inline-grid shrink-0 place-items-center leading-none", className)}
      >
        <span style={{ fontSize: "0.82em", transform: "translateY(-0.03em)" }}>{symbol.value}</span>
      </span>
    );
  return (
    <svg
      {...a11y}
      viewBox="0 0 256 256"
      fill="currentColor"
      className={cn("shrink-0", className)}
      dangerouslySetInnerHTML={{ __html: iconByName(symbol.name)?.svg ?? "" }}
    />
  );
}
