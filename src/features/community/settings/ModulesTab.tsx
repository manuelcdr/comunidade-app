import type { ModuleKey } from "@/domain/types";
import { SwitchRow } from "@/components/SwitchRow";
import type { SettingsTabProps } from "@/features/community/settings/CommunitySettingsPage";

const texts: Record<ModuleKey, { title: string; help: string }> = {
  birthdays: {
    title: "Aniversariantes",
    help: "Mostra quem faz aniversário, se a pessoa permitir.",
  },
  links: { title: "Links úteis", help: "Site, fotos, chave Pix e o que mais ajudar." },
  guests: { title: "Convidados", help: "Quem confirma pode levar alguém de fora." },
  payments: {
    title: "Controle de pagamento",
    help: "Marca quem já pagou ou contribuiu. O app não recebe dinheiro.",
  },
  newcomers: {
    title: "Separar quem está chegando",
    help: "Nas listas, só quem cuida deles vê os nomes.",
  },
  welcome: {
    title: "Acolhida",
    help: "Uma página pública para quem quer conhecer: perguntas, conversa e primeiro encontro.",
  },
  registration: {
    title: "Cadastro",
    help: "Um formulário para quem já participa pedir o acesso ao app.",
  },
};

/** Resources a community may not need. */
export function ModulesTab({ value: s, onChange }: SettingsTabProps) {
  return (
    <div className="space-y-2">
      <p className="pb-1 text-sm text-muted-foreground">
        Desligue o que a comunidade não usa. Nada é apagado: ao ligar de novo, tudo volta.
      </p>
      {(Object.keys(texts) as ModuleKey[]).map((key) => (
        <SwitchRow
          key={key}
          {...texts[key]}
          checked={s.modules[key]}
          onChange={(on) => onChange({ modules: { ...s.modules, [key]: on } })}
        />
      ))}
    </div>
  );
}
