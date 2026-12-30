import { useState } from "react";
import { Check } from "lucide-react";
import { COMMUNITY, type GroupId } from "@/data/community";
import { GroupIcon } from "@/components/GroupCard";
import { fieldInput, fieldLabel, OptionCard } from "@/components/sheet-parts";
import { SymbolPicker } from "@/components/SymbolPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { colorLabels, colorSolid } from "@/lib/group-presentation";
import {
  isValidWhatsappLink,
  sourceAllowed,
  type AccessChange,
  type ColorKey,
  type GroupMap,
  type ParticipationMode,
  type Visibility,
} from "@/lib/group-rules";
import { symbolLabel, type SymbolValue } from "@/lib/symbols";

export interface GroupInfo {
  name: string;
  description: string;
  icon: SymbolValue;
  color: ColorKey;
  whatsapp: string;
}

export const infoIsValid = (d: GroupInfo) =>
  Boolean(d.name.trim()) && (!d.whatsapp.trim() || isValidWhatsappLink(d.whatsapp));

/** Name, description, symbol, color and WhatsApp link: same fields to create and to edit. */
export function GroupInfoFields({
  value: d,
  onChange,
  onPickerOpen,
}: {
  value: GroupInfo;
  onChange: (value: GroupInfo) => void;
  /** Lets the sheet know that a dialog is on top of it. */
  onPickerOpen?: (open: boolean) => void;
}) {
  const [picking, setPicking] = useState(false);
  const pick = (open: boolean) => {
    setPicking(open);
    onPickerOpen?.(open);
  };
  const linkError = d.whatsapp.trim() && !isValidWhatsappLink(d.whatsapp);
  return (
    <>
      <label className={fieldLabel}>
        Nome *
        <Input
          value={d.name}
          maxLength={50}
          onChange={(e) => onChange({ ...d, name: e.target.value })}
          className={fieldInput}
        />
      </label>
      <label className={fieldLabel}>
        Descrição
        <Textarea
          value={d.description}
          maxLength={300}
          onChange={(e) => onChange({ ...d, description: e.target.value })}
          className="mt-1.5 rounded-xl bg-card text-base font-normal md:text-base"
          rows={3}
        />
      </label>
      <div>
        <span className={fieldLabel}>Ícone ou emoji</span>
        <Button
          type="button"
          variant="secondary"
          className="mt-1.5 h-12 w-full justify-start gap-3 rounded-xl"
          onClick={() => pick(true)}
        >
          <GroupIcon group={d} size="sm" />
          {symbolLabel(d.icon)}
        </Button>
      </div>
      {picking && (
        <SymbolPicker
          value={d.icon}
          color={d.color}
          onClose={() => pick(false)}
          onSelect={(icon) => onChange({ ...d, icon })}
        />
      )}
      <fieldset>
        <legend className={fieldLabel}>Cor</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {(Object.keys(colorSolid) as ColorKey[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-label={colorLabels[k]}
              title={colorLabels[k]}
              aria-pressed={d.color === k}
              onClick={() => onChange({ ...d, color: k })}
              className={`grid h-11 w-11 place-items-center rounded-full ring-offset-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${colorSolid[k]} ${d.color === k ? "ring-2 ring-foreground" : ""}`}
            >
              {d.color === k && <Check aria-hidden className="h-4 w-4" />}
            </button>
          ))}
        </div>
      </fieldset>
      <label className={fieldLabel}>
        Link do grupo de WhatsApp{" "}
        <span className="font-normal text-muted-foreground">(opcional)</span>
        <Input
          value={d.whatsapp}
          onChange={(e) => onChange({ ...d, whatsapp: e.target.value })}
          placeholder="https://chat.whatsapp.com/…"
          inputMode="url"
          aria-invalid={Boolean(linkError)}
          className={fieldInput}
        />
      </label>
      {linkError && (
        <p role="alert" className="-mt-3 text-sm text-destructive">
          Use um link de convite como https://chat.whatsapp.com/…
        </p>
      )}
    </>
  );
}

export const modeLabels: Record<ParticipationMode, string> = {
  open: "Aberta",
  managed: "Gerenciada",
  all: "Toda a comunidade",
  groups: "Participantes de outros grupos",
};
export const modeHelp: Record<ParticipationMode, string> = {
  open: "A pessoa pode entrar e sair.",
  managed: "Alguém autorizado inclui; o participante pode sair.",
  all: "Todas as pessoas da comunidade participam automaticamente.",
  groups: "Participam automaticamente as pessoas dos grupos escolhidos.",
};

export const participationIsValid = (d: AccessChange) =>
  d.mode !== "groups" || d.sources.length > 0;

/** Who finds the group and how people join it. */
export function ParticipationFields({
  id,
  groups,
  value: d,
  powered,
  onChange,
}: {
  id: GroupId;
  groups: GroupMap;
  value: AccessChange;
  /** Groups with accesses only take people included by someone. */
  powered?: boolean;
  onChange: (value: AccessChange) => void;
}) {
  const candidates = Object.values(groups).filter(
    (g) => g.id !== id && g.id !== COMMUNITY && (!g.archived || d.sources.includes(g.id)),
  );
  return (
    <>
      <fieldset className="space-y-2">
        <legend className={`${fieldLabel} mb-1.5`}>Visibilidade</legend>
        {(
          [
            ["public", "Público", "Pode ser encontrado pela comunidade."],
            ["private", "Privativo", "Só aparece para quem participa ou administra."],
          ] as [Visibility, string, string][]
        ).map(([k, l, h]) => (
          <OptionCard
            key={k}
            on={d.visibility === k}
            title={l}
            help={h}
            onSelect={() => onChange({ ...d, visibility: k })}
          />
        ))}
      </fieldset>
      <fieldset className="space-y-2">
        <legend className={`${fieldLabel} mb-1.5`}>Forma de participação</legend>
        {powered && (
          <p className="text-sm text-muted-foreground">
            Este grupo dá acessos, então as pessoas entram só quando alguém autorizado inclui.
          </p>
        )}
        {(Object.keys(modeLabels) as ParticipationMode[]).map((k) => (
          <OptionCard
            key={k}
            on={d.mode === k}
            title={modeLabels[k]}
            help={modeHelp[k]}
            disabled={Boolean(powered) && k !== "managed"}
            onSelect={() => onChange({ ...d, mode: k })}
          />
        ))}
        {d.mode === "open" && d.visibility === "private" && (
          <p className="text-sm text-muted-foreground">
            Em grupos privativos ninguém entra sozinho: a entrada aberta vale só para grupos
            públicos.
          </p>
        )}
      </fieldset>
      {d.mode === "groups" && (
        <fieldset className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
          <legend className={`${fieldLabel} mb-1.5`}>Grupos de origem</legend>
          {candidates.map((g) => {
            const on = d.sources.includes(g.id);
            const allowed = on || sourceAllowed(groups, id, g.id);
            return (
              <OptionCard
                key={g.id}
                multiple
                on={on}
                disabled={!allowed}
                icon={<GroupIcon group={g} />}
                title={g.name}
                help={allowed ? undefined : "Já depende deste grupo"}
                onSelect={() =>
                  onChange({
                    ...d,
                    sources: on ? d.sources.filter((s) => s !== g.id) : [...d.sources, g.id],
                  })
                }
              />
            );
          })}
          {!d.sources.length && (
            <p className="text-sm text-destructive">Escolha pelo menos um grupo.</p>
          )}
        </fieldset>
      )}
    </>
  );
}
