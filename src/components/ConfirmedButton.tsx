import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The agenda always uses "tap"; "hold" only remains in the comparison page. */
export type CancelStyle = "hold" | "tap";

const HOLD_MS = 1000;

export function haptic(ms = 35) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
}

function HoldToCancelButton({ onCancel }: { onCancel: () => void }) {
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState(false);
  const frame = useRef<number | null>(null);
  const start = useRef(0);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (frame.current) cancelAnimationFrame(frame.current);
      if (hintTimer.current) clearTimeout(hintTimer.current);
    },
    [],
  );

  const begin = () => {
    if (frame.current) return;
    start.current = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        frame.current = null;
        haptic(60);
        setProgress(0);
        onCancel();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const release = () => {
    if (!frame.current) return;
    cancelAnimationFrame(frame.current);
    frame.current = null;
    if (performance.now() - start.current < 350) {
      setHint(true);
      if (hintTimer.current) clearTimeout(hintTimer.current);
      hintTimer.current = setTimeout(() => setHint(false), 1600);
    }
    setProgress(0);
  };

  const holding = progress > 0;

  return (
    <button
      type="button"
      aria-label="Presença confirmada. Segure por 1 segundo para cancelar"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        begin();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") release();
      }}
      style={{ touchAction: "pan-y", WebkitTouchCallout: "none" }}
      className="tap-target relative h-11 w-full select-none overflow-hidden rounded-xl bg-accent px-4 text-base font-bold text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-foreground/25"
        style={{
          width: `${progress * 100}%`,
          transition: holding ? "none" : "width 200ms ease-out",
        }}
      />
      <span className="relative flex items-center justify-center gap-2.5">
        <span
          aria-hidden
          className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent-foreground text-accent animate-in zoom-in-50 duration-200"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
        </span>
        <span aria-live="polite">
          {holding
            ? "Segure para cancelar…"
            : hint
              ? "Segure 1s para cancelar"
              : "Presença confirmada"}
        </span>
      </span>
    </button>
  );
}

/** Tap opens the question right below, in the same card; nothing is canceled by accident. */
function TapToCancelButton({ onCancel }: { onCancel: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <div>
      <button
        type="button"
        aria-expanded={asking}
        aria-label="Presença confirmada. Toque para mudar"
        onClick={() => setAsking((value) => !value)}
        className="tap-target relative flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-accent px-4 text-base font-bold text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <span
          aria-hidden
          className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-accent-foreground text-accent"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
        </span>
        Presença confirmada
        <ChevronDown
          aria-hidden
          className={cn(
            "absolute right-3 h-4 w-4 opacity-80 transition-transform duration-200",
            asking && "rotate-180",
          )}
        />
      </button>
      {asking && (
        <div className="animate-in fade-in slide-in-from-top-1 pt-3 duration-200">
          <p className="text-center text-sm font-semibold text-foreground">
            Quer mesmo cancelar sua presença?
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAsking(false)}
              className="tap-target h-11 rounded-xl bg-secondary px-3 text-sm font-bold text-secondary-foreground hover:bg-secondary/80 active:scale-[0.98]"
            >
              Manter presença
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                haptic();
                onCancel();
              }}
              className="tap-target h-11 rounded-xl bg-destructive/12 px-3 text-sm font-bold text-destructive hover:bg-destructive/20 hover:text-destructive active:scale-[0.98]"
            >
              Sim, cancelar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** "Presença confirmada", with the way of giving up. */
export const ConfirmedButton = ({ way, onCancel }: { way: CancelStyle; onCancel: () => void }) =>
  way === "tap" ? (
    <TapToCancelButton onCancel={onCancel} />
  ) : (
    <HoldToCancelButton onCancel={onCancel} />
  );
