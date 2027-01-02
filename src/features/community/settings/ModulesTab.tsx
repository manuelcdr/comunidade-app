import { placeKeys } from "@/domain/places";
import type { PlaceKey } from "@/domain/types";
import { GearButton } from "@/components/GearButton";
import { SwitchRow } from "@/components/SwitchRow";
import type { SettingsTabProps } from "@/features/community/settings/CommunitySettingsPage";
import { MenuFields } from "@/features/community/settings/MenuFields";
import { places } from "@/features/places/places";
import type { useSaveAndOpen } from "@/features/shell/use-save-and-open";
import { useApp } from "@/store/hooks";

/** The bottom menu and the resources a community may not need. Each one is set up in itself. */
export function ModulesTab({
  onSetUp,
  ...props
}: SettingsTabProps & {
  /** Opens the settings of a resource. */
  onSetUp: ReturnType<typeof useSaveAndOpen>["open"];
}) {
  const { value: s, onChange } = props;
  const app = { ...useApp(), settings: s };
  const turn = (key: PlaceKey, on: boolean) => onChange({ modules: { ...s.modules, [key]: on } });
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
        {placeKeys.map((key) => {
          const { title, help, settings } = places[key];
          const on = s.modules[key];
          return (
            <SwitchRow
              key={key}
              title={title(app)}
              help={help}
              checked={on}
              action={
                on &&
                settings && (
                  <GearButton
                    label={`Configurar ${title(app)}`}
                    onClick={() => onSetUp({ to: settings })}
                  />
                )
              }
              onChange={(next) => turn(key, next)}
            />
          );
        })}
      </section>
    </>
  );
}
