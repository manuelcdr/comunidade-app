import { useState } from "react";
import { Check } from "lucide-react";
import { newcomerTerms, terms, wordsFor } from "@/domain/terms";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { TermSelect } from "@/components/TermSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CommunityMark } from "@/features/community/CommunityMark";
import type { SettingsTabProps } from "@/features/community/settings/CommunitySettingsSheet";
import { themes } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { SymbolPicker } from "@/symbols/SymbolPicker";

/** Name, symbol, color and vocabulary: what makes the app look like it belongs to them. */
export function IdentityTab({ value: s, onChange, onDialog }: SettingsTabProps) {
  const [picking, setPicking] = useState(false);
  const pick = (open: boolean) => {
    setPicking(open);
    onDialog(open);
  };
  const w = wordsFor(s.term);
  return (
    <>
      <label className={fieldLabel}>
        Nome da comunidade *
        <Input
          value={s.name}
          maxLength={60}
          onChange={(e) => onChange({ name: e.target.value })}
          className={fieldInput}
        />
      </label>
      <label className={fieldLabel}>
        Complemento{" "}
        <span className="font-normal text-muted-foreground">(bairro, cidade, lema…)</span>
        <Input
          value={s.tagline}
          maxLength={60}
          onChange={(e) => onChange({ tagline: e.target.value })}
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
            onClick={() => pick(true)}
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
                onClick={() => onChange({ theme: key })}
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
        <Select value={s.term} onValueChange={(term) => onChange({ term })}>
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
      <TermSelect
        id="community-newcomer-term"
        label="Como vocês chamam quem está chegando"
        options={newcomerTerms}
        value={s.newcomerTerm}
        onChange={(newcomerTerm) => onChange({ newcomerTerm })}
      />
      {picking && (
        <SymbolPicker
          value={s.symbol ?? { kind: "icon", name: "handshake" }}
          color="primary"
          onClose={() => pick(false)}
          onSelect={(symbol) => onChange({ symbol })}
        />
      )}
    </>
  );
}
