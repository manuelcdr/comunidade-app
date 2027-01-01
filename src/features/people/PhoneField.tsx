import { formatPhone, isValidPhone } from "@/domain/people";
import { CheckRow } from "@/components/CheckRow";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { Input } from "@/components/ui/input";

/** Telephone, and whether it is also WhatsApp (almost always). */
export function PhoneField({
  phone,
  whatsapp,
  own,
  onChange,
}: {
  phone: string;
  whatsapp: boolean;
  /** Who writes is giving their own number: the browser may offer it. */
  own?: boolean;
  onChange: (patch: { phone: string } | { whatsapp: boolean }) => void;
}) {
  return (
    <div>
      <label className={fieldLabel}>
        Telefone *
        <Input
          type="tel"
          inputMode="tel"
          autoComplete={own ? "tel" : "off"}
          placeholder="(11) 98765-4321"
          value={phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          onBlur={() => isValidPhone(phone) && onChange({ phone: formatPhone(phone) })}
          className={fieldInput}
        />
      </label>
      <div className="mt-1.5">
        <CheckRow checked={whatsapp} onChange={(on) => onChange({ whatsapp: on })}>
          Este número também é WhatsApp
        </CheckRow>
      </div>
    </div>
  );
}
