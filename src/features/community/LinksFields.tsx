import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { blankLink } from "@/domain/links";
import type { UsefulLink } from "@/domain/types";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";
import { SymbolPicker } from "@/symbols/SymbolPicker";

const kinds = [
  { value: "link", label: "Abrir endereço" },
  { value: "copy", label: "Copiar texto" },
] as const;

/** Addresses to open and texts to copy, in the order they are shown. */
export function LinksFields({
  links,
  onChange,
}: {
  links: UsefulLink[];
  onChange: (links: UsefulLink[]) => void;
}) {
  const [pickingId, setPickingId] = useState<string | null>(null);
  const picking = links.find((l) => l.id === pickingId);
  const setLink = (id: string, patch: Partial<UsefulLink>) =>
    onChange(links.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  return (
    <div className="space-y-3">
      {!links.length && (
        <p className="text-sm text-muted-foreground">
          Nenhum link. Sem nenhum, as outras pessoas não veem esta tela.
        </p>
      )}
      {links.map((link, index) => (
        <div
          key={link.id}
          className="space-y-3 rounded-2xl border border-border bg-card p-3"
          role="group"
          aria-label={link.title || `Link ${index + 1}`}
        >
          <div className="flex items-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Escolher símbolo do link"
              className="h-11 w-11 shrink-0 rounded-xl bg-secondary"
              onClick={() => setPickingId(link.id)}
            >
              <SymbolGlyph symbol={link.symbol} className="!size-7 text-[28px]" />
            </Button>
            <label className={cn(fieldLabel, "min-w-0 flex-1")}>
              Nome
              <Input
                value={link.title}
                maxLength={50}
                onChange={(e) => setLink(link.id, { title: e.target.value })}
                className={cn(fieldInput, "bg-background")}
              />
            </label>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remover ${link.title || "link"}`}
              className="h-11 w-11 shrink-0 rounded-full text-muted-foreground"
              onClick={() => onChange(links.filter((l) => l.id !== link.id))}
            >
              <Trash2 aria-hidden className="h-4 w-4" />
            </Button>
          </div>
          <SegmentedControl
            label="O que o link faz"
            options={kinds}
            value={link.kind}
            onChange={(kind) => setLink(link.id, { kind })}
          />
          <Input
            aria-label={link.kind === "link" ? "Endereço" : "Texto para copiar"}
            inputMode={link.kind === "link" ? "url" : "text"}
            placeholder={link.kind === "link" ? "https://…" : "Ex.: chave Pix"}
            value={link.value}
            onChange={(e) => setLink(link.id, { value: e.target.value })}
            className="h-11 rounded-xl bg-background text-base md:text-base"
          />
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        className="h-11 w-full rounded-xl font-bold"
        onClick={() => onChange([...links, blankLink()])}
      >
        <Plus aria-hidden className="h-4 w-4" />
        Adicionar link
      </Button>
      {picking && (
        <SymbolPicker
          value={picking.symbol}
          color="primary"
          onClose={() => setPickingId(null)}
          onSelect={(symbol) => setLink(picking.id, { symbol })}
        />
      )}
    </div>
  );
}
