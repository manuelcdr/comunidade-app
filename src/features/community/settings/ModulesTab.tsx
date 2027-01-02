import type { ModuleKey, PlaceKey } from "@/domain/types";
import { SwitchRow } from "@/components/SwitchRow";
import type { SettingsTabProps } from "@/features/community/settings/CommunitySettingsPage";
import { MenuFields } from "@/features/community/settings/MenuFields";
import { places } from "@/features/places/places";
import { useApp } from "@/store/hooks";

const texts: Record<ModuleKey, { title?: string; help: string }> = {
  events: { help: "A agenda, com quem vai, presença e valores." },
  birthdays: { help: "Mostra quem faz aniversário, se a pessoa permitir." },
  links: { help: "Site, fotos, chave Pix e o que mais ajudar." },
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
    help: "Uma página pública para quem quer conhecer: perguntas, conversa e primeiro encontro.",
  },
  registration: {
    help: "Um formulário para quem já participa pedir o acesso ao app.",
  },
};

/** Only make sense with events. */
const ofEvents: ModuleKey[] = ["guests", "payments"];

/** The bottom menu and the resources a community may not need. */
export function ModulesTab(props: SettingsTabProps) {
  const { value: s, onChange } = props;
  const app = { ...useApp(), settings: s };
  const keys = (Object.keys(texts) as ModuleKey[]).filter(
    (key) => s.modules.events || !ofEvents.includes(key),
  );
  return (
    <>
      <MenuFields {...props} />
      <section aria-labelledby="modules-title" className="space-y-2">
        <h2 id="modules-title" className="font-display text-lg font-semibold">
          Recursos
        </h2>
        <p className="pb-1 text-sm text-muted-foreground">
          Desligue o que a comunidade não usa. Nada é apagado: ao ligar de novo, tudo volta.
        </p>
        {keys.map((key) => (
          <SwitchRow
            key={key}
            title={texts[key].title ?? places[key as PlaceKey].title(app)}
            help={texts[key].help}
            checked={s.modules[key]}
            onChange={(on) => onChange({ modules: { ...s.modules, [key]: on } })}
          />
        ))}
      </section>
    </>
  );
}
