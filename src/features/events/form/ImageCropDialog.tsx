import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import ReactCrop, { type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Size = { width: number; height: number };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function ImageCropDialog({
  source,
  onApply,
  onCancel,
}: {
  source: string;
  onApply: (image: string) => void;
  onCancel: () => void;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [natural, setNatural] = useState<Size>({ width: 0, height: 0 });
  const [stage, setStage] = useState<Size>({ width: 0, height: 0 });
  const [crop, setCrop] = useState<PercentCrop>({ unit: "%", x: 5, y: 5, width: 90, height: 90 });
  const [zoom, setZoom] = useState(100);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = natural.width > 0 && stage.width > 0 && stage.height > 0;
  const fit = ready
    ? Math.min((stage.width - 40) / natural.width, (stage.height - 40) / natural.height)
    : 1;
  const scale = (fit * zoom) / 100;
  const width = natural.width * scale;
  const height = natural.height * scale;
  // Small images stay centered; larger ones pan within the viewport, never by scrolling it.
  const x =
    width <= stage.width - 40
      ? (stage.width - width) / 2
      : 20 - ((width - stage.width + 40) * position.x) / 100;
  const y =
    height <= stage.height - 40
      ? (stage.height - height) / 2
      : 20 - ((height - stage.height + 40) * position.y) / 100;
  const bounds = {
    left: Math.max(12, x),
    top: Math.max(12, y),
    right: Math.min(stage.width - 12, x + width),
    bottom: Math.min(stage.height - 12, y + height),
  };
  const constrain = (selection: PercentCrop): PercentCrop => {
    if (!ready) return selection;
    const left = clamp((selection.x * stage.width) / 100, bounds.left, bounds.right - 1);
    const top = clamp((selection.y * stage.height) / 100, bounds.top, bounds.bottom - 1);
    return {
      unit: "%",
      x: (left / stage.width) * 100,
      y: (top / stage.height) * 100,
      width:
        (clamp((selection.width * stage.width) / 100, 1, bounds.right - left) / stage.width) * 100,
      height:
        (clamp((selection.height * stage.height) / 100, 1, bounds.bottom - top) / stage.height) *
        100,
    };
  };
  // Callback refs: the dialog mounts its content late, and a cached image may finish loading before
  // onLoad is attached.
  const observerRef = useRef<ResizeObserver | null>(null);
  const attachStage = useCallback((element: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    stageRef.current = element;
    if (!element) return;
    const measure = () => setStage({ width: element.clientWidth, height: element.clientHeight });
    observerRef.current = new ResizeObserver(measure);
    observerRef.current.observe(element);
    measure();
  }, []);
  const attachImage = useCallback((element: HTMLImageElement | null) => {
    imageRef.current = element;
    if (element?.complete && element.naturalWidth)
      setNatural({ width: element.naturalWidth, height: element.naturalHeight });
  }, []);
  useEffect(() => {
    if (!ready) return;
    const initialWidth = natural.width * fit;
    const initialHeight = natural.height * fit;
    const margin = Math.min(12, initialWidth / 10, initialHeight / 10);
    setZoom(100);
    setPosition({ x: 50, y: 50 });
    setCrop({
      unit: "%",
      x: (((stage.width - initialWidth) / 2 + margin) / stage.width) * 100,
      y: (((stage.height - initialHeight) / 2 + margin) / stage.height) * 100,
      width: ((initialWidth - margin * 2) / stage.width) * 100,
      height: ((initialHeight - margin * 2) / stage.height) * 100,
    });
  }, [ready, fit, natural.width, natural.height, stage.width, stage.height]);
  const visibleCrop = constrain(crop);
  const apply = () => {
    const image = imageRef.current;
    if (!image || !ready || !visibleCrop.width || !visibleCrop.height) return;
    setBusy(true);
    try {
      const sx = clamp(((visibleCrop.x * stage.width) / 100 - x) / scale, 0, natural.width);
      const sy = clamp(((visibleCrop.y * stage.height) / 100 - y) / scale, 0, natural.height);
      const sw = Math.min((visibleCrop.width * stage.width) / 100 / scale, natural.width - sx);
      const sh = Math.min((visibleCrop.height * stage.height) / 100 / scale, natural.height - sy);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(sw));
      canvas.height = Math.max(1, Math.round(sh));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas indisponível");
      context.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      onApply(canvas.toDataURL("image/png"));
    } catch {
      setError("Não foi possível recortar esta imagem. Tente outra imagem.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent className="z-[70] flex h-[94dvh] max-h-[46rem] w-[calc(100%-1rem)] max-w-xl flex-col gap-3 overflow-hidden rounded-2xl p-4">
        <DialogTitle className="shrink-0 font-display text-2xl">Ajustar imagem</DialogTitle>
        <DialogDescription className="sr-only">Selecionar a área da capa</DialogDescription>
        <div
          ref={attachStage}
          className="cover-crop relative min-h-0 flex-1 touch-none overflow-hidden rounded-lg bg-secondary"
          data-vaul-no-drag
        >
          <ReactCrop
            crop={visibleCrop}
            disabled={!ready}
            onChange={(_, percent) => setCrop(constrain(percent))}
            minWidth={12}
            minHeight={12}
            className="!block !h-full !w-full"
          >
            <div className="relative h-full w-full touch-none">
              <img
                ref={attachImage}
                src={source}
                alt="Imagem para recorte"
                draggable={false}
                onLoad={(e) =>
                  setNatural({
                    width: e.currentTarget.naturalWidth,
                    height: e.currentTarget.naturalHeight,
                  })
                }
                onError={() => setError("Não foi possível abrir esta imagem.")}
                className="pointer-events-none absolute max-w-none select-none"
                style={{ width, height, left: x, top: y, visibility: ready ? "visible" : "hidden" }}
              />
            </div>
          </ReactCrop>
        </div>
        <div className="shrink-0 space-y-1" data-vaul-no-drag>
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="crop-zoom">Zoom · {zoom}%</Label>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              aria-label="Restaurar enquadramento"
              title="Restaurar enquadramento"
              onClick={() => {
                setZoom(100);
                setPosition({ x: 50, y: 50 });
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
          <input
            id="crop-zoom"
            type="range"
            min={100}
            max={300}
            step={5}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-8 w-full accent-primary"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="crop-x" className="text-xs">
                Posição horizontal
              </Label>
              <input
                id="crop-x"
                type="range"
                min={0}
                max={100}
                disabled={width <= stage.width - 40}
                value={position.x}
                className="h-8 w-full accent-primary disabled:opacity-40"
                onChange={(e) => setPosition((p) => ({ ...p, x: Number(e.target.value) }))}
              />
            </div>
            <div>
              <Label htmlFor="crop-y" className="text-xs">
                Posição vertical
              </Label>
              <input
                id="crop-y"
                type="range"
                min={0}
                max={100}
                disabled={height <= stage.height - 40}
                value={position.y}
                className="h-8 w-full accent-primary disabled:opacity-40"
                onChange={(e) => setPosition((p) => ({ ...p, y: Number(e.target.value) }))}
              />
            </div>
          </div>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button
          type="button"
          variant="secondary"
          disabled={!ready}
          onClick={() => onApply(source)}
          className="h-11 shrink-0 rounded-xl"
        >
          Usar imagem inteira
        </Button>
        <div className="grid shrink-0 grid-cols-2 gap-2">
          <Button type="button" variant="ghost" onClick={onCancel} className="h-11 rounded-xl">
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={busy || !ready || !visibleCrop.width || !visibleCrop.height}
            onClick={apply}
            className="h-11 rounded-xl"
          >
            Aplicar recorte
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
