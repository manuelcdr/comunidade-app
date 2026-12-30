import { useState } from "react";
import { isValidWhatsappLink } from "@/domain/groups";
import { ColorPicker } from "@/components/ColorPicker";
import { ErrorText } from "@/components/ErrorText";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { GroupInfo } from "@/features/groups/group-form";
import { GroupIcon } from "@/features/groups/GroupIcon";
import { symbolLabel } from "@/symbols/catalog";
import { SymbolPicker } from "@/symbols/SymbolPicker";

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
        <ColorPicker
          value={d.color}
          onChange={(color) => onChange({ ...d, color })}
          className="mt-1.5"
        />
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
        <ErrorText className="-mt-3">
          Use um link de convite como https://chat.whatsapp.com/…
        </ErrorText>
      )}
    </>
  );
}
