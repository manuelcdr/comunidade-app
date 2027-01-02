import { CommunityMark } from "@/features/community/CommunityMark";
import { cn } from "@/lib/utils";
import { useApp } from "@/store/hooks";

/** Whose community this is. Title of the Comunidade page, and it scrolls away with it. */
export function CommunityHeading() {
  const { settings, ready } = useApp();
  return (
    <div
      className={cn(
        "mb-4 flex items-center gap-3 transition-opacity duration-200",
        !ready && "opacity-0",
      )}
    >
      <CommunityMark settings={settings} />
      <div className="min-w-0">
        <h1 className="break-words font-display text-xl font-semibold leading-tight tracking-tight">
          {settings.name}
        </h1>
        {settings.tagline && <p className="text-sm text-muted-foreground">{settings.tagline}</p>}
      </div>
    </div>
  );
}
