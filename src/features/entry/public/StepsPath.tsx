import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/**
 * Where the person is in the form, taking little of the screen: a thin line with a dot for each
 * step, the name of the current one, and the list of names to go straight to what is to correct.
 */
export function StepsPath({
  titles,
  current,
  reached,
  onGo,
}: {
  titles: string[];
  /** Starts at 1. */
  current: number;
  /** The furthest step so far: up to it, going back and forth is free. */
  reached: number;
  onGo: (step: number) => void;
}) {
  if (titles.length < 2) return <StepTitle titles={titles} current={1} />;
  return (
    <>
      <div aria-hidden className="relative flex h-5 items-center justify-between">
        <span className="absolute inset-x-1 h-0.5 rounded-full bg-primary/25">
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-350 motion-reduce:transition-none"
            style={{ width: `${((reached - 1) / (titles.length - 1)) * 100}%` }}
          />
        </span>
        {titles.map((title, i) => {
          const step = i + 1;
          return (
            <span key={`${step}-${title}`} className="relative grid h-2.5 w-2.5 place-items-center">
              <span
                className={cn(
                  "absolute rounded-full border-primary transition-all duration-350 motion-reduce:transition-none",
                  step === current
                    ? "h-[18px] w-[18px] border-[5px] bg-card shadow-sm"
                    : step < reached
                      ? "h-2.5 w-2.5 border-[5px] bg-primary"
                      : "h-2.5 w-2.5 border-2 border-primary/40 bg-background",
                )}
              />
            </span>
          );
        })}
      </div>
      <div className="mt-1 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <StepTitle titles={titles} current={current} />
        </div>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              aria-label={`Etapa ${current} de ${titles.length}: ver todas`}
              className="group -mr-2 h-11 shrink-0 gap-1 rounded-full px-3 text-sm font-bold text-muted-foreground hover:text-foreground data-[state=open]:bg-secondary data-[state=open]:text-foreground"
            >
              {current} de {titles.length}
              <ChevronDown
                aria-hidden
                className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={4}
            collisionPadding={16}
            className="z-[60] w-72 max-w-[calc(100vw-2rem)] rounded-2xl border-border p-1.5 shadow-lg"
          >
            {titles.map((title, i) => {
              const step = i + 1;
              const here = step === current;
              const done = step < reached;
              return (
                <DropdownMenuItem
                  key={`${step}-${title}`}
                  disabled={step > reached}
                  aria-current={here ? "step" : undefined}
                  onSelect={() => !here && onGo(step)}
                  className={cn(
                    "min-h-11 gap-3 rounded-xl px-3 text-base font-semibold focus:bg-secondary focus:text-foreground",
                    here && "bg-primary/10",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold",
                      here
                        ? "border-2 border-primary text-primary"
                        : done
                          ? "bg-primary text-primary-foreground"
                          : "border-2 border-border text-muted-foreground",
                    )}
                  >
                    {done && !here ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : step}
                  </span>
                  <span className="min-w-0 flex-1">{title}</span>
                  {done && !here && <span className="sr-only">, completa</span>}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}

/** Every title takes its place, so that a longer one does not push what is below. */
function StepTitle({ titles, current }: { titles: string[]; current: number }) {
  const place =
    "self-center font-display text-xl font-semibold leading-tight transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none";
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
