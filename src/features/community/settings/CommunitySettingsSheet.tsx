import { useEffect, useState } from "react";
import { toast } from "sonner";
import { readSettings } from "@/domain/settings";
import { wordsFor } from "@/domain/terms";
import { COMMUNITY, type CommunitySettings } from "@/domain/types";
import { FormSheet } from "@/components/FormSheet";
import { Tabs } from "@/components/Tabs";
import { IdentityTab } from "@/features/community/settings/IdentityTab";
import { LinksTab } from "@/features/community/settings/LinksTab";
import { ModulesTab } from "@/features/community/settings/ModulesTab";
import { ControlsFields } from "@/features/events/ControlsFields";
import { communityActions } from "@/store/actions/community";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

type Tab = "identity" | "modules" | "defaults" | "links";

/** What the tabs that change the settings receive. */
export interface SettingsTabProps {
  value: CommunitySettings;
  onChange: (patch: Partial<CommunitySettings>) => void;
  /** Lets the sheet know that a dialog is on top of it. */
  onDialog: (open: boolean) => void;
}

/** Everything that adapts the app to a community, in one draft with one save. */
export function CommunitySettingsSheet({ onClose }: { onClose: () => void }) {
  const { settings, groups } = useApp();
  const [initial] = useState(() => ({ settings, controls: groups[COMMUNITY]!.controls }));
  const [d, setD] = useState(initial);
  const [tab, setTab] = useState<Tab>("identity");
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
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
        const result = readSettings(s);
        if ("error" in result) {
          setTab(result.where);
          return setError(result.error);
        }
        communityActions.saveSettings(result.settings, d.controls);
        toast("Configurações salvas");
        onClose();
      }}
      tab={tab}
      top={
        <Tabs
          label="Configurações"
          tabs={[
            ["identity", "Identidade"],
            ["modules", "Recursos"],
            ["defaults", w.Many],
            ["links", "Links"],
          ]}
          value={tab}
          onChange={setTab}
        />
      }
    >
      {tab === "identity" && <IdentityTab {...props} />}
      {tab === "modules" && <ModulesTab {...props} />}
      {tab === "links" && <LinksTab {...props} />}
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
