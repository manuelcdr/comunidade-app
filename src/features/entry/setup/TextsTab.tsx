import { fieldInput, fieldLabel } from "@/components/field-styles";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SetupTabProps } from "@/features/entry/setup/EntrySetupSheet";

/** What the public page says, from the opening to the goodbye. */
export function TextsTab({ config, welcome, onChange }: SetupTabProps) {
  const area = "mt-1.5 min-h-24 rounded-xl bg-card text-base font-normal md:text-base";
  return (
    <>
      <label className={fieldLabel}>
        Título da página *
        <Input
          value={config.title}
          maxLength={60}
          onChange={(e) => onChange({ title: e.target.value })}
          className={fieldInput}
        />
      </label>
      <label className={fieldLabel}>
        Apresentação
        <Textarea
          value={config.intro}
          maxLength={1500}
          onChange={(e) => onChange({ intro: e.target.value })}
          className={area}
        />
      </label>
      <label className={fieldLabel}>
        Texto do botão *
        <Input
          value={config.invite}
          maxLength={30}
          onChange={(e) => onChange({ invite: e.target.value })}
          className={fieldInput}
        />
      </label>
      {welcome && (
        <label className={fieldLabel}>
          Quando não há data disponível
          <Textarea
            value={welcome.closedText}
            maxLength={500}
            onChange={(e) => onChange({ closedText: e.target.value })}
            className={area}
          />
        </label>
      )}
      <label className={fieldLabel}>
        O que a pessoa autoriza ao enviar *
        <Textarea
          value={config.declaration}
          maxLength={1500}
          onChange={(e) => onChange({ declaration: e.target.value })}
          className={area}
        />
        <span className="mt-1.5 block font-normal text-muted-foreground">
          Diga para que servem as respostas. A própria pessoa precisa marcar.
        </span>
      </label>
      <label className={fieldLabel}>
        Mensagem depois de enviar
        <Textarea
          value={config.farewell}
          maxLength={1500}
          onChange={(e) => onChange({ farewell: e.target.value })}
          className={area}
        />
      </label>
    </>
  );
}
