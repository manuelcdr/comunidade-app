import { useEffect, useState } from "react";
import { toast } from "sonner";
import { contactsOf } from "@/domain/people";
import { readSettings, toAbout, type CommunityAbout } from "@/domain/settings";
import { wordsFor } from "@/domain/terms";
import { COMMUNITY, type CommunitySettings, type EventContact } from "@/domain/types";
import { FormSheet } from "@/components/FormSheet";
import { Tabs } from "@/components/Tabs";
import { ContactTab } from "@/features/community/settings/ContactTab";
import { IdentityTab } from "@/features/community/settings/IdentityTab";
import { ModulesTab } from "@/features/community/settings/ModulesTab";
import { ControlsFields } from "@/features/events/ControlsFields";
import { PeoplePicker } from "@/features/people/PeoplePicker";
import { communityActions } from "@/store/actions/community";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

type Tab = "identity" | "modules" | "defaults" | "contact";

/** What the tabs that change the settings receive. */
export interface SettingsTabProps {
  value: CommunitySettings;
  onChange: (patch: Partial<CommunitySettings>) => void;
  /** Lets the sheet know that a dialog is on top of it. */
  onDialog: (open: boolean) => void;
}

/** Everything that adapts the app to a community, in one draft with one save. */
export function CommunitySettingsSheet({ onClose }: { onClose: () => void }) {
  const { settings, groups, people } = useApp();
  const [initial] = useState(() => ({
    settings,
    controls: groups[COMMUNITY]!.controls,
    about: toAbout(groups[COMMUNITY]!),
  }));
  const [d, setD] = useState(initial);
  const [tab, setTab] = useState<Tab>("identity");
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  /** People marked in the picker of responsibles; null while it is closed. */
  const [picked, setPicked] = useState<EventContact[] | null>(null);
  const s = d.settings;
  const w = wordsFor(s.term);
  const props: SettingsTabProps = {
    value: s,
    onChange: (patch) => {
      setError("");
      setD((c) => ({ ...c, settings: { ...c.settings, ...patch } }));
    },
    onDialog: setDialogOpen,
  };

  const setAbout = (patch: Partial<CommunityAbout>) => {
    setError("");
    setD((c) => ({ ...c, about: { ...c.about, ...patch } }));
  };

  // The chosen color is seen at once in the whole app and goes back if nothing is saved.
  useEffect(() => {
    ui.set({ themePreview: s.theme });
    return () => ui.set({ themePreview: null });
  }, [s.theme]);

  return (
    <FormSheet
      title="Configurar a comunidade"
      dirty={JSON.stringify(d) !== JSON.stringify(initial)}
      submitLabel="Salvar"
      error={error}
      blockClose={dialogOpen}
      onClose={onClose}
      onSubmit={() => {
        const result = readSettings(s, d.about);
        if ("error" in result) {
          setTab(result.where);
          return setError(result.error);
        }
        communityActions.saveSettings(result.settings, { ...result.about, controls: d.controls });
        toast("Configurações salvas");
        onClose();
      }}
      onInnerClose={() => setPicked(null)}
      inner={
        picked && (
          <PeoplePicker
            title="Responsáveis"
            selected={picked}
            onChange={setPicked}
            backLabel="Voltar"
            onBack={() => setPicked(null)}
            onDone={() => {
              setAbout({ responsibles: picked.flatMap((c) => c.personId ?? []) });
              setPicked(null);
            }}
          />
        )
      }
      tab={tab}
      top={
        <Tabs
          label="Configurações"
          tabs={[
            ["identity", "Identidade"],
            ["modules", "Recursos"],
            ["defaults", w.Many],
            ["contact", "Contato"],
          ]}
          value={tab}
          onChange={setTab}
        />
      }
    >
      {tab === "identity" && <IdentityTab {...props} />}
      {tab === "modules" && <ModulesTab {...props} />}
      {tab === "contact" && (
        <ContactTab
          {...props}
          about={d.about}
          onAbout={setAbout}
          onPickResponsibles={() => setPicked(contactsOf(people, d.about.responsibles))}
        />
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
    </FormSheet>
  );
}
