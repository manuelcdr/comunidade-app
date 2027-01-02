import { useState } from "react";
import { Eye } from "lucide-react";
import { toast } from "sonner";
import { expiredCount } from "@/domain/entry";
import { readConfig, type SetupTab } from "@/domain/entry-form";
import { inEntryTeam } from "@/domain/permissions";
import { newcomerTerms, readTerm, talkTerms } from "@/domain/terms";
import { countText } from "@/domain/text";
import type { EntryConfig, EntryKind, WelcomeConfig } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Tabs } from "@/components/Tabs";
import { Button } from "@/components/ui/button";
import { entryPaths } from "@/features/entry/entry-paths";
import { QuestionEditor } from "@/features/entry/setup/QuestionEditor";
import { QuestionsTab } from "@/features/entry/setup/QuestionsTab";
import { RulesTab } from "@/features/entry/setup/RulesTab";
import { SetupPreview } from "@/features/entry/setup/SetupPreview";
import { TextsTab } from "@/features/entry/setup/TextsTab";
import { FormPage } from "@/features/shell/FormPage";
import { PageGate } from "@/features/shell/InnerPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { setupActions } from "@/store/actions/entry";
import { useApp, useRules } from "@/store/hooks";

/** What every tab receives. `welcome` is the same draft, when it is of "Acolhida". */
export interface SetupTabProps {
  config: EntryConfig;
  welcome: WelcomeConfig | null;
  onChange: (patch: Partial<WelcomeConfig>) => void;
}

/** Everything a community decides about one of the ways in, in one draft with one save. */
export function EntrySetupPage({ kind }: { kind: EntryKind | undefined }) {
  const ctx = useRules();
  const allowed = Boolean(kind && ctx.mine.has("manage_community") && inEntryTeam(ctx, kind));
  return (
    <PageGate
      parent={kind ? `/comunidade/${entryPaths[kind]}` : "/comunidade"}
      title="Configurar"
      allowed={allowed}
    >
      {kind && <Setup kind={kind} />}
    </PageGate>
  );
}

function Setup({ kind }: { kind: EntryKind }) {
  const parent = `/comunidade/${entryPaths[kind]}`;
  const goBack = useGoBack(parent);
  const { entrySetup, settings, requests, now } = useApp();
  const [initial] = useState(() => ({
    config: entrySetup[kind] as EntryConfig,
    term: settings.newcomerTerm,
  }));
  const [d, setD] = useState(initial);
  const [tab, setTab] = useState<SetupTab>("rules");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [erasing, setErasing] = useState(0);
  const change = (patch: Partial<WelcomeConfig>) => {
    setError("");
    setD((c) => ({ ...c, config: { ...c.config, ...patch } }));
  };
  const props: SetupTabProps = {
    config: d.config,
    welcome: kind === "welcome" ? (d.config as WelcomeConfig) : null,
    onChange: change,
  };

  const save = (sure: boolean) => {
    const term = readTerm(d.term, newcomerTerms);
    const talkTerm = props.welcome?.talk ? readTerm(props.welcome.talkTerm, talkTerms) : "conversa";
    if (!term || !talkTerm) {
      setTab("rules");
      return setError("Escreva o nome que escolheu em “Outro”.");
    }
    const result = readConfig({
      ...d.config,
      // Without the talk, a name left in the middle does not matter.
      ...(props.welcome?.talk && { talkTerm }),
    });
    if ("error" in result) {
      setTab(result.where);
      return setError(result.error);
    }
    const lost = expiredCount(requests, kind, result.config, now);
    if (lost && !sure) return setErasing(lost);
    setupActions.save({ [kind]: result.config }, term);
    toast("Configurações salvas");
    goBack({ saved: true });
  };

  const inner =
    preview !== null ? (
      <SetupPreview kind={kind} config={d.config} step={preview} onStep={setPreview} />
    ) : editing ? (
      <QuestionEditor
        steps={d.config.steps}
        id={editing}
        onChange={(steps) => change({ steps })}
        onClose={() => setEditing(null)}
      />
    ) : undefined;

  return (
    <>
      <FormPage
        parent={parent}
        title={`Configurar ${initial.config.name}`}
        dirty={JSON.stringify(d) !== JSON.stringify(initial)}
        submitLabel="Salvar"
        error={error}
        inner={inner}
        onSubmit={() => save(false)}
        tab={tab}
        top={
          <Tabs
            label="Configurações"
            tabs={[
              ["rules", "Regras"],
              ["questions", "Perguntas"],
              ["texts", "Textos"],
            ]}
            value={tab}
            onChange={setTab}
          />
        }
      >
        {tab === "rules" && (
          <RulesTab {...props} term={d.term} onTerm={(term) => setD((c) => ({ ...c, term }))} />
        )}
        {tab === "questions" && <QuestionsTab {...props} onEdit={setEditing} />}
        {tab === "texts" && <TextsTab {...props} />}
        {tab !== "rules" && (
          <Button
            type="button"
            variant="secondary"
            className="h-11 w-full rounded-xl font-bold"
            onClick={() => setPreview(tab === "texts" ? 0 : 1)}
          >
            <Eye aria-hidden className="h-4 w-4" />
            Ver como fica
          </Button>
        )}
      </FormPage>
      <Confirm
        open={erasing > 0}
        title="Apagar respostas antigas?"
        body={`Com este prazo, as respostas e anotações de ${countText(erasing, "pedido", "pedidos")} são apagadas agora. Não dá para desfazer.`}
        action="Apagar e salvar"
        danger
        onCancel={() => setErasing(0)}
        onConfirm={() => save(true)}
      />
    </>
  );
}
