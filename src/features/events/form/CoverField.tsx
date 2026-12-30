import { useEffect, useRef, useState } from "react";
import { Crop, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ImageCropDialog } from "@/features/events/form/ImageCropDialog";
import { shrinkImage } from "@/lib/image";
import { coverSource } from "@/lib/pictures";

/** Picture of the event, always cropped and reduced before being kept. */
export function CoverField({
  cover,
  onChange,
  onError,
  onDialog,
}: {
  cover: string | undefined;
  onChange: (cover: string | undefined) => void;
  onError: (message: string) => void;
  /** Lets the sheet know that a dialog is on top of it. */
  onDialog: (open: boolean) => void;
}) {
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<string | null>(null);
  useEffect(
    () => () => {
      if (uploadRef.current) URL.revokeObjectURL(uploadRef.current);
    },
    [],
  );

  const preview = (open: boolean) => {
    setPreviewing(open);
    onDialog(open);
  };
  const openCrop = (source: string | null) => {
    setCropSource(source);
    onDialog(source !== null);
  };

  return (
    <>
      <div className="space-y-2">
        <Label>Capa</Label>
        {cover ? (
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              aria-label="Ampliar capa"
              title="Ampliar capa"
              className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-secondary p-2"
              onClick={() => preview(true)}
            >
              <img
                src={coverSource(cover)}
                alt="Prévia da capa"
                className="h-full w-full object-contain"
              />
            </Button>
            <div className="flex min-w-0 flex-1 flex-col">
              <Button
                type="button"
                variant="ghost"
                className="h-11 justify-start rounded-xl px-2"
                onClick={() => fileRef.current?.click()}
              >
                <ImagePlus className="h-4 w-4 shrink-0" aria-hidden />
                Trocar
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="h-11 justify-start rounded-xl px-2"
                onClick={() => openCrop(coverSource(cover))}
              >
                <Crop className="h-4 w-4 shrink-0" aria-hidden />
                Ajustar recorte
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="h-11 justify-start rounded-xl px-2 text-destructive"
                onClick={() => onChange(undefined)}
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden />
                Remover
              </Button>
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="secondary"
            className="h-11 w-full rounded-xl"
            onClick={() => fileRef.current?.click()}
          >
            <ImagePlus className="h-5 w-5" aria-hidden />
            Adicionar capa
          </Button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            if (uploadRef.current) URL.revokeObjectURL(uploadRef.current);
            const url = URL.createObjectURL(file);
            uploadRef.current = url;
            openCrop(url);
          }}
        />
      </div>
      <Dialog open={previewing} onOpenChange={preview}>
        <DialogContent className="z-[70] max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl rounded-2xl p-4">
          <DialogTitle className="pr-6 font-display text-xl">Capa</DialogTitle>
          <DialogDescription className="sr-only">Visualização da imagem inteira</DialogDescription>
          {cover && (
            <img
              src={coverSource(cover)}
              alt="Capa ampliada"
              className="max-h-[65dvh] w-full rounded-lg object-contain"
            />
          )}
          <Button
            type="button"
            variant="secondary"
            className="h-11 rounded-xl"
            onClick={() => preview(false)}
          >
            Voltar ao formulário
          </Button>
        </DialogContent>
      </Dialog>
      {cropSource && (
        <ImageCropDialog
          source={cropSource}
          onCancel={() => openCrop(null)}
          onApply={(image) => {
            openCrop(null);
            shrinkImage(image)
              .then(onChange)
              .catch(() => onError("Não foi possível abrir esta imagem."));
          }}
        />
      )}
    </>
  );
}
