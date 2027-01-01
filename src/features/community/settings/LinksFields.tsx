import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { newId } from "@/domain/ids";
import type { UsefulLink } from "@/domain/types";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SettingsTabProps } from "@/features/community/settings/CommunitySettingsSheet";
import { cn } from "@/lib/utils";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";
import { SymbolPicker } from "@/symbols/SymbolPicker";

const kinds = [
  { value: "link", label: "Abrir endereço" },
  { value: "copy", label: "Copiar texto" },
] as const;

/** Links and keys shown in "Links úteis". */
export function LinksFields({ value: s, onChange, onDialog }: SettingsTabProps) {
  const [pickingId, setPickingId] = useState<string | null>(null);
  const picking = s.links.find((l) => l.id === pickingId);
  const pick = (id: string | null) => {
    setPickingId(id);
    onDialog(id !== null);
  };
  const setLink = (id: string, patch: Partial<UsefulLink>) =>
    onChange({ links: s.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  return (
    <div className="space-y-3">
      {!s.links.length && (
        <p className="text-sm text-muted-foreground">
          Nenhum link ainda. Quando houver, aparecem na tela Comunidade.
        </p>
      )}
      {s.links.map((link, index) => (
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
              onClick={() => pick(link.id)}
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
              onClick={() => onChange({ links: s.links.filter((l) => l.id !== link.id) })}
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
        onClick={() =>
          onChange({
            links: [
              ...s.links,
              {
                id: newId("link"),
                title: "",
                kind: "link",
                value: "",
                symbol: { kind: "icon", name: "globe-hemisphere-west" },
              },
            ],
          })
        }
      >
        <Plus aria-hidden className="h-4 w-4" />
        Adicionar link
      </Button>
      {picking && (
        <SymbolPicker
          value={picking.symbol}
          color="primary"
          onClose={() => pick(null)}
          onSelect={(symbol) => setLink(picking.id, { symbol })}
        />
      )}
    </div>
  );
}
