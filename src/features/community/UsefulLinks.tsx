import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import type { UsefulLink } from "@/domain/types";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { PlaceFrame } from "@/features/places/PlaceFrame";
import { PlaceGate } from "@/features/places/PlaceGate";
import { PlaceSheet } from "@/features/shell/PlaceSheet";
import { useApp } from "@/store/hooks";
import { SymbolGlyph } from "@/symbols/SymbolGlyph";

const row =
  "flex min-h-16 w-full items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 text-left shadow-sm hover:ring-1 hover:ring-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Addresses and keys the community wants at hand (site, photos, Pix…), over Comunidade. */
export function LinksSheet({ open }: { open: boolean }) {
  return (
    <PlaceSheet open={open} className="space-y-3">
      <div className="pr-12">
        <DrawerTitle className="font-display text-2xl font-semibold leading-tight">
          Links úteis
        </DrawerTitle>
        <DrawerDescription className="sr-only">Endereços e chaves da comunidade</DrawerDescription>
      </div>
      <LinkList />
    </PlaceSheet>
  );
}

/** The same, as a page of the bottom menu. */
export function LinksPage() {
  return (
    <PlaceGate place="links">
      <PlaceFrame place="links" title="Links úteis">
        <div className="space-y-3 px-5 pt-3">
          <LinkList />
        </div>
      </PlaceFrame>
    </PlaceGate>
  );
}

function LinkList() {
  const { links } = useApp().settings;
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (link: UsefulLink) => {
    try {
      await navigator.clipboard.writeText(link.value);
      setCopied(link.id);
      toast("Copiado");
    } catch {
      toast("Não foi possível copiar. Segure o texto para copiar.");
    }
  };
  return (
    <>
      {links.map((link) => {
        const content = (
          <>
            <span
              aria-hidden
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground"
            >
              <SymbolGlyph symbol={link.symbol} className="h-7 w-7 text-[28px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold leading-tight">{link.title}</span>
              {link.kind === "copy" && (
                <span className="mt-0.5 block select-text break-all text-sm text-muted-foreground">
                  {link.value}
                </span>
              )}
            </span>
          </>
        );
        return link.kind === "copy" ? (
          <button key={link.id} type="button" className={row} onClick={() => void copy(link)}>
            {content}
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-primary">
              {copied === link.id ? (
                <Check aria-hidden className="h-4 w-4" />
              ) : (
                <Copy aria-hidden className="h-4 w-4" />
              )}
              {copied === link.id ? "Copiado" : "Copiar"}
            </span>
          </button>
        ) : (
          <a key={link.id} href={link.value} target="_blank" rel="noreferrer" className={row}>
            {content}
            <ExternalLink aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
            <span className="sr-only">Abre em outra janela</span>
          </a>
        );
      })}
    </>
  );
}
