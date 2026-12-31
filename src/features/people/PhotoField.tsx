import { useRef } from "react";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { squarePhoto } from "@/lib/image";

/** Photo of a person, cut in a square and reduced before being kept. */
export function PhotoField({
  name,
  photo,
  onChange,
  onError,
}: {
  name: string;
  photo: string | undefined;
  onChange: (photo: string | undefined) => void;
  /** Where the form shows what went wrong; otherwise a passing message does. */
  onError?: (message: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const fail = () => {
    const message = "Não foi possível abrir esta imagem.";
    if (onError) onError(message);
    else toast(message);
  };
  return (
    <div className="flex items-center gap-4">
      <PersonAvatar
        person={{ name: name || "?", photo }}
        className="h-24 w-24 rounded-2xl text-2xl"
      />
      <div className="flex flex-col items-start">
        <Button
          type="button"
          variant="ghost"
          className="h-11 rounded-xl px-2"
          onClick={() => fileRef.current?.click()}
        >
          <Camera aria-hidden className="h-4 w-4" />
          {photo ? "Trocar foto" : "Adicionar foto"}
        </Button>
        {photo && (
          <Button
            type="button"
            variant="ghost"
            className="h-11 rounded-xl px-2 text-destructive hover:text-destructive"
            onClick={() => onChange(undefined)}
          >
            <Trash2 aria-hidden className="h-4 w-4" />
            Remover foto
          </Button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) squarePhoto(file).then(onChange).catch(fail);
        }}
      />
    </div>
  );
}
