import { useState } from "react";
import { toast } from "sonner";
import { blankLink, readLinks } from "@/domain/links";
import { LinksFields } from "@/features/community/LinksFields";
import { usePlaces } from "@/features/places/use-places";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { placePath } from "@/lib/page-path";
import { communityActions } from "@/store/actions/community";
import { useApp, useRules } from "@/store/hooks";

/** Where whoever takes care of the community changes "Links úteis". */
export function LinksSettingsPage() {
  const parent = placePath("links", usePlaces().menu.includes("links"));
  const { settings } = useApp();
  const allowed = useRules().mine.has("manage_community") && settings.modules.links;
  return (
    <PageGate parent={parent} title="Configurar links úteis" allowed={allowed}>
      <LinksForm parent={parent} />
    </PageGate>
  );
}

function LinksForm({ parent }: { parent: string }) {
  const goBack = useGoBack(parent);
  const { links } = useApp().settings;
  // Without any, the first one is already there to be filled in.
  const [initial] = useState(() => (links.length ? links : [blankLink()]));
  const [d, setD] = useState(initial);
  const [error, setError] = useState("");
  return (
    <FormPage
      parent={parent}
      title="Configurar links úteis"
      dirty={JSON.stringify(d) !== JSON.stringify(initial)}
      submitLabel="Salvar"
      error={error}
      onSubmit={() => {
        const result = readLinks(d);
        if ("error" in result) return setError(result.error);
        communityActions.saveSettings(result);
        toast("Links salvos");
        goBack({ saved: true });
      }}
    >
      <LinksFields
        links={d}
        onChange={(next) => {
          setError("");
          setD(next);
        }}
      />
    </FormPage>
  );
}
