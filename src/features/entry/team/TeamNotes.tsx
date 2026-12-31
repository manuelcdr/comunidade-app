import { useEffect, useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";

/** Saved when leaving the field or the sheet, so nothing typed is lost. */
export function TeamNotes({
  saved,
  signature,
  onSave,
}: {
  saved: string;
  signature: string;
  onSave: (notes: string) => void;
}) {
  const [text, setText] = useState(saved);
  const latest = useRef({ text, saved, onSave });
  useEffect(() => {
    latest.current = { text, saved, onSave };
  });
  const save = () => {
    const now = latest.current;
    if (now.text.trim() !== now.saved) now.onSave(now.text.trim());
  };
  useEffect(() => save, []);
  return (
    <label className="block text-sm font-bold">
      Anotações da equipe
      <Textarea
        value={text}
        maxLength={2000}
        placeholder="Só a equipe vê."
        onChange={(e) => setText(e.target.value)}
        onBlur={save}
        className="mt-1.5 min-h-24 rounded-xl bg-card text-base font-normal md:text-base"
      />
      {signature && saved && (
        <span className="mt-1 block font-normal text-muted-foreground">{signature}</span>
      )}
    </label>
  );
}
