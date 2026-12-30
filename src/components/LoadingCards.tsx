import { cn } from "@/lib/utils";

/** Empty cards in the place of a list that is still loading. */
export function LoadingCards({
  label,
  count,
  className,
  cardClassName,
}: {
  label: string;
  count: number;
  className?: string;
  /** Height of the real card, so the page does not jump. */
  cardClassName: string;
}) {
  return (
    <div role="status" aria-label={label} className={className}>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={cn(
            "animate-pulse rounded-2xl border border-border/80 bg-card motion-reduce:animate-none",
            cardClassName,
          )}
        />
      ))}
    </div>
  );
}
