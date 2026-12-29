import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  iconCategories,
  iconSuggestions,
  icons,
  loadEmojis,
  searchCatalog,
  symbolLabel,
  type CatalogItem,
  type SymbolValue,
} from "@/lib/symbols";
import { colorSolid } from "@/lib/group-presentation";
import type { ColorKey } from "@/lib/group-rules";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Tab = "icons" | "emojis";
const SUGGESTED = "Sugestões";
const tones = [
  "Padrão",
  "Pele clara",
  "Pele morena clara",
  "Pele morena",
  "Pele morena escura",
  "Pele escura",
];

function toSymbol(item: CatalogItem, tone: number): SymbolValue {
  if (!item.emoji) return { kind: "icon", name: item.name };
  const skin = tone > 0 ? item.skins?.find((s) => s.tone === tone) : undefined;
  return { kind: "emoji", value: skin?.emoji ?? item.emoji, label: skin?.labelPt ?? item.labelPt };
}

/** Shared picker: Icons and Emojis tabs, Portuguese search, categories and a named preview. */
export function SymbolPicker({
  value,
  color,
  onClose,
  onSelect,
}: {
  value: SymbolValue;
  color: ColorKey;
  onClose: () => void;
  onSelect: (symbol: SymbolValue) => void;
}) {
  const [tab, setTab] = useState<Tab>(value.kind === "emoji" ? "emojis" : "icons");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(SUGGESTED);
  const [emojis, setEmojis] = useState<CatalogItem[] | null>(null);
  const [chosen, setChosen] = useState<SymbolValue>(value);
  const [chosenItem, setChosenItem] = useState<CatalogItem | null>(null);
  const [tone, setTone] = useState(0);

  useEffect(() => {
    if (tab === "emojis" && !emojis) loadEmojis().then(setEmojis);
  }, [tab, emojis]);
  const emojiCategories = useMemo(
    () => [...new Set((emojis ?? []).map((e) => e.groupThemePt))],
    [emojis],
  );
  const categories = tab === "icons" ? [SUGGESTED, ...iconCategories] : emojiCategories;
  const activeCategory = categories.includes(category) ? category : (categories[0] ?? "");
  const source = tab === "icons" ? icons : (emojis ?? []);
  const items = query.trim()
    ? searchCatalog(source, query)
    : tab === "icons" && activeCategory === SUGGESTED
      ? iconSuggestions
      : source.filter((item) => item.groupThemePt === activeCategory);

  const switchTab = (next: Tab) => {
    setTab(next);
    setQuery("");
    setCategory(next === "icons" ? SUGGESTED : "");
  };
  const pick = (item: CatalogItem) => {
    setChosenItem(item);
    setChosen(toSymbol(item, item.skins?.length ? tone : 0));
  };
  const isChosen = (item: CatalogItem) =>
    item.emoji
      ? chosen.kind === "emoji" &&
        (chosen.value === item.emoji || Boolean(item.skins?.some((s) => s.emoji === chosen.value)))
      : chosen.kind === "icon" && chosen.name === item.name;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="z-[70] flex h-[88dvh] max-h-[88dvh] w-[calc(100%-1.5rem)] max-w-xl flex-col gap-0 overflow-hidden rounded-2xl p-0">
        <div className="shrink-0 space-y-3 px-4 pb-3 pt-4">
          <DialogTitle className="pr-8 font-display text-xl">Escolher símbolo</DialogTitle>
          <DialogDescription className="sr-only">Escolha um ícone ou emoji</DialogDescription>
          <div
            role="tablist"
            aria-label="Tipo de símbolo"
            className="grid grid-cols-2 rounded-xl bg-secondary p-1"
          >
            {(["icons", "emojis"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => switchTab(t)}
                className={cn(
                  "h-10 rounded-lg text-sm font-bold",
                  tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                {t === "icons" ? "Ícones" : "Emojis"}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              aria-label={tab === "icons" ? "Buscar ícone" : "Buscar emoji"}
              placeholder={
                tab === "icons"
                  ? "Buscar ícone (ex.: fogo, música)"
                  : "Buscar emoji (ex.: festa, coração)"
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-11 rounded-xl bg-card pl-9"
            />
          </div>
          {!query.trim() && categories.length > 0 && (
            <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5" aria-label="Categorias">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={activeCategory === c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "h-9 shrink-0 whitespace-nowrap rounded-full px-3 text-sm font-semibold",
                    activeCategory === c
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-border px-3 py-2">
          {tab === "emojis" && !emojis ? (
            <p role="status" className="p-4 text-sm text-muted-foreground">
              Carregando emojis…
            </p>
          ) : items.length === 0 ? (
            <p role="status" className="p-4 text-sm text-muted-foreground">
              Nenhum símbolo encontrado.
            </p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(48px,1fr))] gap-1">
              {items.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  aria-label={item.labelPt}
                  title={item.labelPt}
                  aria-pressed={isChosen(item)}
                  onClick={() => pick(item)}
                  className={cn(
                    "grid h-12 place-items-center rounded-xl border-2 text-foreground",
                    isChosen(item)
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-transparent hover:bg-secondary",
                  )}
                >
                  {item.emoji ? (
                    <span aria-hidden className="text-[22px] leading-none">
                      {item.emoji}
                    </span>
                  ) : (
                    <SymbolGlyph symbol={{ kind: "icon", name: item.name }} className="h-7 w-7" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="shrink-0 space-y-3 border-t border-border bg-background px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "grid h-12 w-12 shrink-0 place-items-center rounded-xl",
                colorSolid[color],
              )}
            >
              <SymbolGlyph symbol={chosen} className="h-7 w-7 text-[28px]" />
            </span>
            <p
              className="min-w-0 flex-1 text-sm font-semibold first-letter:uppercase"
              aria-live="polite"
            >
              {symbolLabel(chosen)}
            </p>
          </div>
          {chosenItem?.skins?.length ? (
            <div className="flex gap-1" role="radiogroup" aria-label="Tom de pele">
              {[0, 1, 2, 3, 4, 5].map((t) => {
                const sample = t
                  ? chosenItem.skins?.find((s) => s.tone === t)?.emoji
                  : chosenItem.emoji;
                return sample ? (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={tone === t}
                    aria-label={tones[t]}
                    onClick={() => {
                      setTone(t);
                      setChosen(toSymbol(chosenItem, t));
                    }}
                    className={cn(
                      "grid h-11 w-11 place-items-center rounded-xl border-2 text-2xl",
                      tone === t ? "border-primary" : "border-transparent",
                    )}
                  >
                    {sample}
                  </button>
                ) : null;
              })}
            </div>
          ) : null}
          <div className="grid grid-cols-[1fr_1.6fr] gap-2">
            <Button
              type="button"
              variant="ghost"
              className="h-11 rounded-xl font-bold"
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              className="h-11 rounded-xl font-bold"
              onClick={() => {
                onSelect(chosen);
                onClose();
              }}
            >
              Usar símbolo
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
