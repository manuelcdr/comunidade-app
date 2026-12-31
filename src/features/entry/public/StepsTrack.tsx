import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * The steps side by side, moving under a header and a footer that stay still. Each one scrolls by
 * itself: the page never changes height or goes back to the top, which is what made it jump.
 */
export function StepsTrack({ steps, current }: { steps: ReactNode[]; current: number }) {
  const track = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Still out of sight, so nobody sees it move.
    track.current?.children[current - 1]?.scrollTo({ top: 0, behavior: "instant" });
  }, [current]);
  return (
    <div className="min-h-0 flex-1 overflow-clip">
      <div
        ref={track}
        className="flex h-full transition-transform duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform motion-reduce:transition-none"
        style={{ transform: `translateX(-${(current - 1) * 100}%)` }}
      >
        {steps.map((content, i) => (
          <div
            key={i}
            inert={i !== current - 1}
            className="h-full w-full shrink-0 space-y-6 overflow-y-auto overscroll-contain px-4 pb-6 pt-5"
          >
            {content}
          </div>
        ))}
      </div>
    </div>
  );
}
