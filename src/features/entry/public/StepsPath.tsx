import { Fragment } from "react";
import { Check } from "lucide-react";
import type { SymbolValue } from "@/domain/types";
import { cn } from "@/lib/utils";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";

/** The way through the form: what is done, where the person is and what is left. */
export function StepsPath({
  steps,
  current,
  onBack,
}: {
  steps: { title: string; symbol: SymbolValue }[];
  /** Starts at 1. */
  current: number;
  onBack: (step: number) => void;
}) {
  // Many steps: smaller marks and then only dots, so that they always fit in one line.
  const many = steps.length > 5;
  const dots = steps.length > 7;
  const mark = cn(
    "grid shrink-0 place-items-center rounded-full transition-colors duration-300",
    dots ? "h-3 w-3" : many ? "h-6 w-6" : "h-9 w-9",
  );
  const here = cn(mark, "bg-primary text-primary-foreground shadow-md ring-4 ring-primary/20");
  const glyph = many ? "h-4 w-4 text-base" : "h-5 w-5 text-xl";
  return (
    <ol aria-label="Etapas" className="flex min-h-12 items-center">
      {steps.map(({ title, symbol }, i) => {
        const step = i + 1;
        const done = step < current;
        return (
          <Fragment key={`${step}-${title}`}>
            {i > 0 && (
              <li
                aria-hidden
                className={cn(
                  "h-1 min-w-0 flex-1 rounded-full bg-primary/20",
                  many ? "mx-0.5" : "mx-1.5",
                )}
              >
                <span
                  className={cn(
                    "block h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none",
                    step <= current ? "w-full" : "w-0",
                  )}
                />
              </li>
            )}
            <li aria-current={step === current ? "step" : undefined}>
              {done ? (
                <button
                  type="button"
                  aria-label={`Voltar para ${title}`}
                  onClick={() => onBack(step)}
                  className={cn(
                    mark,
                    "relative bg-primary text-primary-foreground after:absolute after:-inset-y-2.5 after:-inset-x-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  )}
                >
                  {!dots && (
                    <Check
                      aria-hidden
                      className={many ? "h-3.5 w-3.5" : "h-5 w-5"}
                      strokeWidth={3}
                    />
                  )}
                </button>
              ) : (
                <span
                  className={step === current ? here : cn(mark, "bg-card text-muted-foreground")}
                >
                  {!dots && <SymbolGlyph symbol={symbol} className={glyph} />}
                  <span className="sr-only">{title}</span>
                </span>
              )}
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
