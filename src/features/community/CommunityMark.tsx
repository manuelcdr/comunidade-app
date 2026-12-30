import { HeartHandshake } from "lucide-react";
import type { CommunitySettings } from "@/domain/types";
import { cn } from "@/lib/utils";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";

/** Symbol of the community over its color. */
export function CommunityMark({
  settings,
  className,
}: {
  settings: Pick<CommunitySettings, "symbol">;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground",
        className,
      )}
    >
      {settings.symbol ? (
        <SymbolGlyph symbol={settings.symbol} className="h-7 w-7 text-[28px]" />
      ) : (
        <HeartHandshake className="h-6 w-6" />
      )}
    </span>
  );
}
