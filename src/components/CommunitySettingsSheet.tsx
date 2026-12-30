import { useEffect, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { COMMUNITY, type ModuleKey, type UsefulLink } from "@/data/community";
import { CommunityMark } from "@/components/CommunityMark";
import { ControlsFields } from "@/components/ControlsFields";
import { fieldInput, fieldLabel, FormSheet, SwitchRow, Tabs } from "@/components/sheet-parts";
import { SymbolGlyph } from "@/components/SymbolGlyph";
import { SymbolPicker } from "@/components/SymbolPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { appStore, useApp } from "@/lib/app-store";
import { newId } from "@/lib/event-rules";
import { readLinks } from "@/lib/links";
import { terms, wordsFor } from "@/lib/terms";
import { applyTheme, themes } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Tab = "identity" | "modules" | "defaults" | "links";

const moduleTexts: Record<ModuleKey, [string, string]> = {
  birthdays: ["Aniversariantes", "Mostra quem faz aniversário, se a pessoa permitir."],
  links: ["Links úteis", "Site, fotos, chave Pix e o que mais ajudar."],
  guests: ["Convidados", "Quem confirma pode levar alguém de fora."],
  payments: ["Controle de pagamento", "Marca quem já pagou. O app não recebe dinheiro."],
  newcomers: ["Novatos", "Separa quem acabou de chegar e protege os nomes."],
};

/** Everything that adapts the app to a community, in one draft with one save. */
export function CommunitySettingsSheet({ onClose }: { onClose: () => void }) {
  const { settings, groups } = useApp();
  const [initial] = useState(() => ({ settings, controls: groups[COMMUNITY]!.controls }));
  const [d, setD] = useState(initial);
  const [tab, setTab] = useState<Tab>("identity");
  const [error, setError] = useState("");
  /** "mark" for the community symbol, or the id of a link. */
  const [picking, setPicking] = useState<string | null>(null);
  const s = d.settings;
  const w = wordsFor(s.term);
  const set = (patch: Partial<typeof s>) => {
    setError("");
    setD((c) => ({ ...c, settings: { ...c.settings, ...patch } }));
  };
  const setLink = (id: string, patch: Partial<UsefulLink>) =>
    set({ links: s.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  // The chosen color is seen at once in the whole app and goes back if nothing is saved.
  useEffect(() => {
    applyTheme(s.theme);
    return () => applyTheme(appStore.get().settings.theme);
  }, [s.theme]);

  const pickingLink = s.links.find((l) => l.id === picking);

  return (
    <FormSheet
      title="Configurar a comunidade"
      dirty={JSON.stringify(d) !== JSON.stringify(initial)}
      submitLabel="Salvar"
      blockClose={picking !== null}
      onClose={onClose}
      onSubmit={() => {
        if (!s.name.trim()) {
          setTab("identity");
          return setError("Escreva o nome da comunidade.");
        }
        const result = readLinks(s.links);
        if ("error" in result) {
          setTab("links");
          return setError(result.error);
        }
        appStore.set((state) => ({
          settings: {
            ...s,
            name: s.name.trim(),
            tagline: s.tagline.trim(),
            links: result.links,
          },
          groups: {
            ...state.groups,
            [COMMUNITY]: { ...state.groups[COMMUNITY]!, controls: d.controls },
          },
        }));
        toast("Configurações salvas");
        onClose();
      }}
      top={
        <Tabs
          label="Configurações"
          tabs={[
            ["identity", "Identidade"],
            ["modules", "Recursos"],
            ["defaults", w.Many],
            ["links", "Links"],
          ]}
          value={tab}
          onChange={setTab}
        />
      }
    >
      {tab === "identity" && (
        <>
          <label className={fieldLabel}>
            Nome da comunidade *
            <Input
              value={s.name}
              maxLength={60}
              onChange={(e) => set({ name: e.target.value })}
              className={fieldInput}
            />
          </label>
          <label className={fieldLabel}>
            Complemento{" "}
            <span className="font-normal text-muted-foreground">(bairro, cidade, lema…)</span>
            <Input
              value={s.tagline}
              maxLength={60}
              onChange={(e) => set({ tagline: e.target.value })}
              className={fieldInput}
            />
          </label>
          <div>
            <span className={fieldLabel}>Símbolo</span>
            <div className="mt-1.5 flex items-center gap-2">
              <CommunityMark settings={s} />
              <Button
                type="button"
                variant="secondary"
                className="h-11 flex-1 rounded-xl"
                onClick={() => setPicking("mark")}
              >
                Escolher símbolo
              </Button>
            </div>
          </div>
          <fieldset>
            <legend className={fieldLabel}>Cor principal</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {Object.entries(themes).map(([key, theme]) => {
                const on = s.theme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set({ theme: key })}
                    className={cn(
                      "flex min-h-12 items-center gap-2.5 rounded-xl border bg-card px-3 text-left text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      on ? "border-foreground" : "border-border",
                    )}
                  >
                    <span
                      aria-hidden
                      style={{ background: theme.primary }}
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-primary-foreground"
                    >
                      {on && <Check className="h-4 w-4" strokeWidth={3} />}
                    </span>
                    {theme.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div>
            <label htmlFor="community-term" className={fieldLabel}>
              Como vocês chamam a agenda
            </label>
            <Select value={s.term} onValueChange={(term) => set({ term })}>
              <SelectTrigger id="community-term" className="mt-1.5 h-11 rounded-xl bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(terms).map((key) => (
                  <SelectItem key={key} value={key} className="min-h-11">
                    {wordsFor(key).Many}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Muda em todo o app: “Próxim{w.o}s {w.many}”, “Criar {w.one}”.
            </p>
          </div>
        </>
      )}

      {tab === "modules" && (
        <div className="space-y-2">
          <p className="pb-1 text-sm text-muted-foreground">
            Desligue o que a comunidade não usa. Nada é apagado: ao ligar de novo, tudo volta.
          </p>
          {(Object.keys(moduleTexts) as ModuleKey[]).map((key) => (
            <SwitchRow
              key={key}
              title={moduleTexts[key][0]}
              help={moduleTexts[key][1]}
              checked={s.modules[key]}
              onChange={(on) => set({ modules: { ...s.modules, [key]: on } })}
            />
          ))}
        </div>
      )}

      {tab === "defaults" && (
        <>
          <p className="text-sm text-muted-foreground">
            {w.O}s {w.many} para todos e os novos grupos já começam assim. Cada grupo e cada {w.one}{" "}
            pode mudar o seu, e o que já existe fica como está.
          </p>
          <ControlsFields
            value={d.controls}
            modules={s.modules}
            onChange={(controls) => setD((c) => ({ ...c, controls }))}
          />
        </>
      )}

      {tab === "links" && (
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
                  onClick={() => setPicking(link.id)}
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
                  onClick={() => set({ links: s.links.filter((l) => l.id !== link.id) })}
                >
                  <Trash2 aria-hidden className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
                {(
                  [
                    ["link", "Abrir endereço"],
                    ["copy", "Copiar texto"],
                  ] as const
                ).map(([kind, label]) => (
                  <button
                    key={kind}
                    type="button"
                    role="radio"
                    aria-checked={link.kind === kind}
                    onClick={() => setLink(link.id, { kind })}
                    className={cn(
                      "min-h-11 rounded-lg text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      link.kind === kind ? "bg-card shadow-sm" : "text-muted-foreground",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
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
              set({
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
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
      {picking && (
        <SymbolPicker
          value={
            pickingLink?.symbol ??
            (picking === "mark" && s.symbol ? s.symbol : { kind: "icon", name: "handshake" })
          }
          color="primary"
          onClose={() => setPicking(null)}
          onSelect={(symbol) =>
            picking === "mark" ? set({ symbol }) : setLink(picking, { symbol })
          }
        />
      )}
    </FormSheet>
  );
}
