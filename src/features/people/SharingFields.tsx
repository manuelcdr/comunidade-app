import type { Person } from "@/domain/types";
import { SwitchRow } from "@/components/SwitchRow";
import { useApp } from "@/store/hooks";

/** What the person lets the others see in the profile. */
export function SharingFields({
  value,
  whatsapp,
  onChange,
}: {
  value: Person["privacy"];
  /** The number has WhatsApp; otherwise the button calls. */
  whatsapp: boolean;
  onChange: (value: Person["privacy"]) => void;
}) {
  const { modules } = useApp().settings;
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-bold">O que as outras pessoas veem</h3>
      {modules.birthdays && (
        <SwitchRow
          title="Aniversário"
          help="Só o dia e o mês."
          checked={value.birthday}
          onChange={(birthday) => onChange({ ...value, birthday })}
        />
      )}
      <SwitchRow
        title={whatsapp ? "Botão do WhatsApp" : "Botão para ligar"}
        help="Sempre aparece para quem procura um responsável ou organizador."
        checked={value.whatsapp}
        onChange={(on) => onChange({ ...value, whatsapp: on })}
      />
    </section>
  );
}
