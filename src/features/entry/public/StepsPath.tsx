import { Fragment, useEffect, useRef } from "react";
import type { SymbolValue } from "@/domain/types";
import { cn } from "@/lib/utils";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";

/**
 * The way through the form. Every step keeps its symbol, so that the person finds the one to
 * correct; the color tells what is done, where the person is and what is left.
 */
export function StepsPath({
  steps,
  current,
  reached,
  onGo,
}: {
  steps: { title: string; symbol: SymbolValue }[];
  /** Starts at 1. */
  current: number;
  /** The furthest step so far: up to it, going back and forth is free. */
  reached: number;
  onGo: (step: number) => void;
}) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // With many steps the path is wider than the screen: the current one stays in the middle.
    const path = list.current;
    const here = path?.querySelector<HTMLElement>("[aria-current]");
    if (!path || !here) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    path.scrollTo({
      left: here.offsetLeft - (path.clientWidth - here.offsetWidth) / 2,
      behavior: still ? "instant" : "smooth",
    });
  }, [current]);
  return (
    <ol
      ref={list}
      aria-label="Etapas"
      className="relative -mx-4 flex items-center overflow-x-auto overscroll-x-contain px-5 py-2 [scrollbar-width:none]"
    >
      {steps.map(({ title, symbol }, i) => {
        const step = i + 1;
        const here = step === current;
        const done = step < reached;
        return (
          <Fragment key={`${step}-${title}`}>
            {i > 0 && (
              <li aria-hidden className="mx-1.5 h-1 min-w-4 flex-1 rounded-full bg-primary/20">
                <span
                  className={cn(
                    "block h-full rounded-full bg-primary transition-[width] duration-400 motion-reduce:transition-none",
                    step <= reached ? "w-full" : "w-0",
                  )}
                />
              </li>
            )}
            <li aria-current={here ? "step" : undefined} className="shrink-0">
              <button
                type="button"
                disabled={here || step > reached}
                aria-label={`${title}${here ? ", etapa atual" : done ? ", completa" : ""}`}
                onClick={() => onGo(step)}
                className={cn(
                  "grid h-11 w-11 place-items-center rounded-full border-2 transition-[color,background-color,border-color,box-shadow,scale] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none",
                  here
                    ? "scale-110 border-primary bg-card text-primary shadow-md ring-4 ring-primary/25"
                    : done
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-transparent bg-primary/10 text-muted-foreground",
                )}
              >
                <SymbolGlyph symbol={symbol} className="h-6 w-6 text-2xl" />
              </button>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}

/** Every title takes its place, so that a longer one does not push what is below. */
export function StepTitle({ titles, current }: { titles: string[]; current: number }) {
  const place =
    "font-display text-2xl font-semibold leading-tight transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none";
  return (
    <div className="grid">
      {titles.map((title, i) =>
        i === current - 1 ? (
          <h1 key={i} className={place}>
            {title}
          </h1>
        ) : (
          <p key={i} aria-hidden className={cn(place, "opacity-0")}>
            {title}
          </p>
        ),
      )}
    </div>
  );
}
