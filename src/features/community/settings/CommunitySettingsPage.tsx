import { useEffect, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { toast } from "sonner";
import { contactsOf } from "@/domain/people";
import { readSettings, toAbout, type CommunityAbout } from "@/domain/settings";
import { COMMUNITY, type CommunitySettings, type EventContact } from "@/domain/types";
import { Tabs } from "@/components/Tabs";
import { ContactTab } from "@/features/community/settings/ContactTab";
import { IdentityTab } from "@/features/community/settings/IdentityTab";
import { ModulesTab } from "@/features/community/settings/ModulesTab";
import { PeoplePicker } from "@/features/people/PeoplePicker";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { useSaveAndOpen } from "@/features/shell/use-save-and-open";
import { settingsTab, type SettingsTab } from "@/lib/settings-tab";
import { communityActions } from "@/store/actions/community";
import { useApp, useRules } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** What the tabs that change the settings receive. */
export interface SettingsTabProps {
  value: CommunitySettings;
  onChange: (patch: Partial<CommunitySettings>) => void;
}

const parent = "/comunidade/geral";

/**
 * What belongs to the whole community, in one draft with one save. What belongs to a resource is set
 * up in the resource itself: here there is only a shortcut to it.
 */
export function CommunitySettingsPage() {
  const allowed = useRules().mine.has("manage_community");
  return (
    <PageGate parent={parent} title="Configurar a comunidade" allowed={allowed}>
      <Settings />
    </PageGate>
  );
}

function Settings() {
  const goBack = useGoBack(parent);
  const { settings, groups, people } = useApp();
  const [initial] = useState(() => ({
    settings,
    about: toAbout(groups[COMMUNITY]!),
  }));
  const [d, setD] = useState(initial);
  // In the address, so that coming back from the settings of a resource finds the list again.
  const { aba: tab = "identidade" } = settingsTab(useSearch({ strict: false }));
  const navigate = useNavigate();
  const setTab = (aba: SettingsTab) =>
    void navigate({ to: ".", search: { aba }, state: true, replace: true, viewTransition: false });
  const [error, setError] = useState("");
  /** People marked in the picker of responsibles; null while it is closed. */
  const [picked, setPicked] = useState<EventContact[] | null>(null);
  const s = d.settings;
  const props: SettingsTabProps = {
    value: s,
    onChange: (patch) => {
      setError("");
      setD((c) => ({ ...c, settings: { ...c.settings, ...patch } }));
    },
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

  const dirty = JSON.stringify(d) !== JSON.stringify(initial);
  const save = () => {
    const result = readSettings(s, d.about);
    if ("error" in result) {
      setTab(result.where);
      setError(result.error);
      return false;
    }
    communityActions.saveSettings(result.settings, result.about);
    return true;
  };
  const shortcut = useSaveAndOpen(dirty, save);

  return (
    <FormPage
      parent={parent}
      title="Configurar a comunidade"
      dirty={dirty}
      submitLabel="Salvar"
      error={error}
      onSubmit={() => {
        if (!save()) return;
        toast("Configurações salvas");
        goBack({ saved: true });
      }}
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
            ["identidade", "Identidade"],
            ["recursos", "Recursos"],
            ["contato", "Contato"],
          ]}
          value={tab}
          onChange={setTab}
        />
      }
    >
      {tab === "identidade" && <IdentityTab {...props} />}
      {tab === "recursos" && <ModulesTab {...props} onSetUp={shortcut.open} />}
      {tab === "contato" && (
        <ContactTab
          about={d.about}
          onAbout={setAbout}
          onPickResponsibles={() => setPicked(contactsOf(people, d.about.responsibles))}
        />
      )}
      {shortcut.question}
    </FormPage>
  );
}
